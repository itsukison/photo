// POST /api/webhooks/stripe
// Stripe → server event receiver. Verifies signatures, is idempotent, and
// handles the full payment lifecycle for bookings and reschedule fees.

import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe';
import { getAdminSupabase, getAnonSupabase } from '@/lib/supabase-server';
import { sendBookingNotifications } from '@/lib/booking-email';
import { notifyRefundsForCharge, sendRefundNotification } from '@/lib/refund-email';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Stripe requires the raw request body for signature verification. The app
// router provides req.text() which preserves the raw payload.
export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  if (!STRIPE_WEBHOOK_SECRET) {
    console.error('[webhook] STRIPE_WEBHOOK_SECRET is not configured');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('[webhook] signature verification failed', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = getAnonSupabase();

  // Record the event first. If this event was already processed, skip it.
  const { data: inserted, error: recordErr } = await supabase.rpc('record_stripe_event', {
    p_event_id: event.id,
    p_event_type: event.type,
  });
  if (recordErr) {
    console.error('[webhook] record_stripe_event failed', recordErr.message);
    return NextResponse.json({ error: 'event record failed' }, { status: 500 });
  }
  try {
    if (inserted === false) {
      // A previous attempt may have completed payment but failed to deliver an
      // email. Re-run the idempotent notification service on duplicate events.
      if ((event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') && event.data.object.payment_status === 'paid') {
        if (event.data.object.metadata?.kind === 'reschedule_fee') await applyPaidMove(event.data.object);
        else await notifyForSession(event.data.object);
      }
      if (event.type === 'checkout.session.expired' && event.data.object.metadata?.kind === 'reschedule_fee') {
        await handleCheckoutExpired(event.data.object);
      }
      if (event.type === 'charge.refunded') {
        await handleChargeRefunded(event.data.object);
        await notifyRefundsForCharge(event.data.object.id, event.id);
      }
      if (event.type === 'refund.created' || event.type === 'refund.updated') {
        await sendRefundNotification(event.data.object.id, event.id);
      }
      return NextResponse.json({ received: true, duplicate: true });
    }

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        await handleCheckoutCompleted(event.data.object);
        break;
      }
      case 'checkout.session.expired': {
        await handleCheckoutExpired(event.data.object);
        break;
      }
      case 'payment_intent.payment_failed': {
        await handlePaymentFailed(event.data.object);
        break;
      }
      case 'charge.refunded': {
        await handleChargeRefunded(event.data.object);
        await notifyRefundsForCharge(event.data.object.id, event.id);
        break;
      }
      case 'refund.created':
      case 'refund.updated': {
        await sendRefundNotification(event.data.object.id, event.id);
        break;
      }
      case 'charge.dispute.created': {
        await handleChargeDisputeCreated(event.data.object);
        break;
      }
      default:
        // Unhandled event types are acknowledged to stop Stripe retries.
        break;
    }
  } catch (err) {
    console.error(`[webhook] handler for ${event.type} threw`, err);
    return NextResponse.json({ error: 'handler error' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (session.payment_status !== 'paid') return;
  if (session.metadata?.kind === 'reschedule_fee') return applyPaidMove(session);
  const supabase = getAnonSupabase();

  const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;

  // Fetch the PI to recover the charge id.
  let chargeId: string | null = null;
  if (paymentIntentId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(paymentIntentId, { expand: ['latest_charge'] });
      const charge = pi.latest_charge;
      if (typeof charge === 'string') chargeId = charge;
      else if (charge && 'id' in charge) chargeId = charge.id;
    } catch (err) {
      console.warn('[webhook] failed to expand payment intent', err);
    }
  }

  // Default: booking payment.
  const { error } = await supabase.rpc('mark_booking_paid', {
    p_session_id: session.id,
    p_payment_intent_id: paymentIntentId,
    p_charge_id: chargeId,
  });
  if (error) {
    throw new Error('Could not mark paid booking');
  }

  await notifyForSession(session);
}

// A recorded Stripe event may have failed after receipt. Retry the reserved
// move on redelivery. A completed move already cleared its session ID.
async function applyPaidMove(session: Stripe.Checkout.Session) {
  const { error } = await getAnonSupabase().rpc('complete_paid_reschedule', { p_session_id: session.id });
  if (!error) return;
  if (error.message.includes('BOOKING_NOT_FOUND') && session.metadata?.booking_id) {
    const { data } = await getAdminSupabase().from('bookings').select('date,start_minutes')
      .eq('id', session.metadata.booking_id).maybeSingle();
    if (data && data.date === session.metadata.new_date && String(data.start_minutes) === session.metadata.new_start_minutes) return;
  }
  throw new Error('Paid move needs review. Check the reserved time before releasing it.');
}

async function notifyForSession(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.booking_id || session.client_reference_id;
  if (!bookingId) {
    console.warn('[webhook] paid checkout is missing a booking id', session.id);
    return;
  }

  // Explicit provider rejections may be retried by Stripe. The permanent
  // database claim prevents a duplicate delivery after an uncertain response.
  await sendBookingNotifications(bookingId);
}

async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  const supabase = getAnonSupabase();
  const kind = session.metadata?.kind;
  if (kind === 'reschedule_fee') {
    // Clear the pending reschedule; the booking stays on its original slot.
    if (!session.metadata?.booking_id) throw new Error('Missing reschedule booking');
    const { error } = await getAdminSupabase().from('bookings').update({
      pending_reschedule_date: null,
      pending_reschedule_start_minutes: null,
      reschedule_session_id: null,
    }).eq('id',session.metadata.booking_id).eq('reschedule_session_id', session.id);
    if (error) throw new Error('Could not release expired reschedule hold');
    return;
  }
  const { error } = await supabase.rpc('mark_booking_payment_failed', { p_session_id: session.id });
  if (error) console.error('[webhook] mark_booking_payment_failed (expired) failed', error.message);
}

async function handlePaymentFailed(pi: Stripe.PaymentIntent) {
  // Look up the session from the payment intent's id stored on the booking.
  const supabase = getAnonSupabase();
  const { data: rows } = await supabase
    .from('bookings')
    .select('id, stripe_checkout_session_id')
    .eq('stripe_payment_intent_id', pi.id)
    .limit(1);
  const sessionId = rows?.[0]?.stripe_checkout_session_id;
  if (!sessionId) return;
  const { error } = await supabase.rpc('mark_booking_payment_failed', { p_session_id: sessionId });
  if (error) console.error('[webhook] mark_booking_payment_failed (pi) failed', error.message);
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  // Sync refund_amount_cents to the canonical Stripe value. Handles refunds
  // issued outside our admin UI (e.g. directly in Stripe dashboard).
  const supabase = getAnonSupabase();
  const refundTotal = charge.amount_refunded;
  const { data: rows, error: selErr } = await supabase
    .from('bookings')
    .select('id, total_price, refund_amount_cents')
    .eq('stripe_charge_id', charge.id)
    .limit(1);
  if (selErr || !rows?.[0]) {
    console.warn('[webhook] charge.refunded: booking not found for charge', charge.id);
    return;
  }
  const booking = rows[0];
  const totalCents = charge.amount_captured;
  const paymentStatus = refundTotal >= totalCents ? 'refunded' : refundTotal > 0 ? 'partially_refunded' : 'paid';
  const { error: updErr } = await supabase
    .from('bookings')
    .update({
      refund_amount_cents: refundTotal,
      payment_status: paymentStatus,
      refunded_at: new Date().toISOString(),
    })
    .eq('id', booking.id);
  if (updErr) console.error('[webhook] charge.refunded update failed', updErr.message);
}

async function handleChargeDisputeCreated(dispute: Stripe.Dispute) {
  const supabase = getAnonSupabase();
  const chargeId = typeof dispute.charge === 'string' ? dispute.charge : dispute.charge.id;
  const { error } = await supabase
    .from('bookings')
    .update({
      payment_status: 'disputed',
      cancelled_reason: 'dispute_opened',
    })
    .eq('stripe_charge_id', chargeId);
  if (error) console.error('[webhook] dispute update failed', error.message);
  // Admin should investigate in Membercheck.
}
