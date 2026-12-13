import 'server-only';

import { randomUUID } from 'node:crypto';
import { v5 as uuidV5 } from 'uuid';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { getAdminSupabase } from '@/lib/supabase-server';
import { deliverClaimedEmail, normalizeResendSender, type DeliveryClaim } from '@/lib/booking-confirmation';
import { refundIneligibility, renderRefundConfirmation, type RefundFacts } from '@/lib/refund-confirmation';

const OWNER = 'studio.on.snap@gmail.com';
const TABLE = 'booking_refund_email_notifications';
const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
type Booking = { id: string; reference: string; client_email: string; status: string; stripe_charge_id: string | null; stripe_payment_intent_id: string | null };
type Prepared = { refund: Stripe.Refund; charge: Stripe.Charge; booking: Booking | null; recipient: string; payload: Record<string, unknown> };
export type RefundPreview = { refundId: string; status: string | null; reason: string | null; bookingReference?: string | null; originalAmount?: number; refundAmount?: number; currency?: string; subject?: unknown; recipientAvailable?: boolean };

function stripeId(value: string | { id: string } | null | undefined): string | null {
  return typeof value === 'string' ? value : value?.id ?? null;
}

export function refundEmailCutoff(): number {
  const raw = process.env.REFUND_EMAIL_START_UNIX?.trim();
  return raw && /^\d+$/.test(raw) ? Number(raw) : 0;
}

async function prepare(refundId: string): Promise<{ preview: RefundPreview; prepared?: Prepared }> {
  if (!/^re_[A-Za-z0-9]+$/.test(refundId)) throw new Error('Invalid refund ID');
  // Read current Stripe state, not an old/out-of-order webhook snapshot.
  const refund = await stripe.refunds.retrieve(refundId);
  const preview: RefundPreview = { refundId, status: refund.status, reason: null };
  const cutoff = refundEmailCutoff();
  if (!Number.isSafeInteger(cutoff) || cutoff <= 0) return { preview: { ...preview, reason: 'disabled' } };
  if (refund.created < cutoff) return { preview: { ...preview, reason: 'historical-refund' } };
  if (refund.status !== 'succeeded') return { preview: { ...preview, reason: 'refund-not-completed' } };
  const chargeId = stripeId(refund.charge);
  if (!chargeId) return { preview: { ...preview, reason: 'refund-has-no-charge' } };
  const charge = await stripe.charges.retrieve(chargeId);
  const paymentId = stripeId(charge.payment_intent);
  const facts: RefundFacts = {
    id: refund.id, chargeId, paymentId: stripeId(refund.payment_intent),
    created: refund.created, status: refund.status,
    amount: refund.amount, currency: refund.currency,
  };
  const reason = refundIneligibility(facts, {
    id: charge.id, paymentId, paid: charge.paid, captured: charge.captured,
    amountCaptured: charge.amount_captured, currency: charge.currency, livemode: charge.livemode,
  }, cutoff);
  if (reason) return { preview: { ...preview, reason } };

  const supabase = getAdminSupabase();
  const fields = 'id, reference, client_email, status, stripe_charge_id, stripe_payment_intent_id';
  // Canonical IDs only. Never guess another booking from its amount/email/date.
  const byCharge = await supabase.from('bookings').select(fields).eq('stripe_charge_id', charge.id);
  if (byCharge.error) throw new Error('Could not look up refunded booking');
  const byPayment = paymentId ? await supabase.from('bookings').select(fields).eq('stripe_payment_intent_id', paymentId) : { data: [], error: null };
  if (byPayment.error) throw new Error('Could not verify refunded booking payment');
  const candidates = [...new Map([...(byCharge.data ?? []), ...(byPayment.data ?? [])].map(row => [row.id, row as Booking])).values()];
  if (candidates.length > 1) throw new Error('Refund matches conflicting booking records');
  const booking = candidates[0] ?? null;
  const payment = paymentId ? await stripe.paymentIntents.retrieve(paymentId) : null;
  if (booking) {
    if ((booking.stripe_charge_id && booking.stripe_charge_id !== charge.id) || (booking.stripe_payment_intent_id && booking.stripe_payment_intent_id !== paymentId)) throw new Error('Refund booking payment mismatch');
    for (const metadata of [charge.metadata, payment?.metadata]) {
      if ((metadata?.booking_id && metadata.booking_id !== booking.id) || (metadata?.booking_reference && metadata.booking_reference !== booking.reference)) throw new Error('Refund booking metadata mismatch');
    }
  }
  // Additional payments without a Membercheck link get a payment refund notice,
  // never a fabricated booking reference or cancellation confirmation.
  const recipient = (booking?.client_email || charge.billing_details.email || charge.receipt_email || payment?.receipt_email || '').trim().toLowerCase();
  if (!emailPattern.test(recipient)) throw new Error('Refund recipient needs manual review');
  const content = renderRefundConfirmation({
    refundId: refund.id, paymentId: paymentId || charge.id,
    reference: booking?.reference, bookingStatus: booking?.status,
    originalCents: charge.amount_captured, refundCents: refund.amount, currency: refund.currency,
  });
  const payload = {
    from: normalizeResendSender(process.env.RESEND_FROM_EMAIL, process.env.RESEND_FROM_NAME?.trim() || 'Studio ON'),
    to: [recipient], cc: recipient !== OWNER ? [OWNER] : undefined,
    reply_to: process.env.RESEND_REPLY_TO_EMAIL?.trim() || OWNER,
    subject: content.subject, text: content.text, html: content.html, headers: content.headers,
    tags: [{ name: 'notification_type', value: 'refund' }, { name: 'stripe_refund_id', value: refund.id }],
  };
  return {
    preview: { ...preview, bookingReference: booking?.reference ?? null, originalAmount: charge.amount_captured, refundAmount: refund.amount, currency: refund.currency, subject: content.subject, recipientAvailable: true },
    prepared: { refund, charge, booking, recipient, payload },
  };
}

export async function previewRefundNotification(refundId: string): Promise<RefundPreview> {
  return (await prepare(refundId)).preview;
}

export async function sendRefundNotification(refundId: string, eventId: string): Promise<'sent' | 'skipped'> {
  if (process.env.VERCEL_ENV !== 'production' || !refundEmailCutoff()) return 'skipped';
  const { prepared } = await prepare(refundId);
  if (!prepared) return 'skipped';
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error('Refund mail provider is not configured');
  const { refund, charge, booking, recipient } = prepared;
  const supabase = getAdminSupabase();
  const id = uuidV5(`studio-on:refund-email:${refund.id}`, uuidV5.URL);
  let payload = prepared.payload;
  const update = async (claim: DeliveryClaim, values: Record<string, unknown>) => {
    const result = await supabase.from(TABLE).update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', claim.id).eq('attempt_token', claim.token).eq('status', 'sending').select('id');
    if (result.error || result.data?.length !== 1) throw new Error('Could not persist refund email outcome');
  };
  return deliverClaimedEmail({
    claim: async () => {
      const token = randomUUID();
      const attempt = { status: 'sending', attempt_token: token, attempted_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      const inserted = await supabase.from(TABLE).insert({
        id, stripe_refund_id: refund.id, stripe_charge_id: charge.id, stripe_payment_intent_id: stripeId(charge.payment_intent),
        booking_id: booking?.id ?? null, recipient_email: recipient, original_amount: charge.amount_captured,
        refund_amount: refund.amount, currency: refund.currency, stripe_event_id: eventId,
        payload, attempt_count: 1, ...attempt,
      });
      if (!inserted.error) return { id, token };
      if (inserted.error.code !== '23505') throw new Error('Could not claim refund email');
      const existing = await supabase.from(TABLE).select('status, attempt_token, attempt_count, last_error, payload').eq('stripe_refund_id', refund.id).single();
      if (existing.error || !existing.data) throw new Error('Could not read refund delivery history');
      const previous = existing.data;
      if (previous.status === 'sent' || previous.status === 'sending') return null;
      if (previous.status !== 'failed' || !previous.last_error?.startsWith('EXPLICIT_REJECTION_V1: ')) throw new Error('Refund delivery requires reconciliation');
      // Freeze the payload across retries for Resend idempotency, even if the
      // booking status or customer email was edited after an explicit rejection.
      payload = previous.payload;
      const retried = await supabase.from(TABLE).update({ ...attempt, attempt_count: previous.attempt_count + 1, last_error: null })
        .eq('id', id).eq('status', 'failed').eq('attempt_token', previous.attempt_token).select('id');
      if (retried.error) throw new Error('Could not retry rejected refund email');
      return retried.data?.length === 1 ? { id, token } : null;
    },
    send: async () => {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20_000),
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `studio-on-refund-${refund.id}` },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { id?: string; message?: string; error?: { message?: string } };
      return { ok: response.ok, status: response.status, id: result.id, message: result.message || result.error?.message };
    },
    sent: (claim, messageId) => update(claim, { status: 'sent', resend_email_id: messageId, sent_at: new Date().toISOString(), last_error: null }),
    rejected: (claim, reason) => update(claim, { status: 'failed', last_error: `EXPLICIT_REJECTION_V1: ${reason}` }),
    // A claimed send never expires: uncertain HTTP/provider/DB outcomes cannot
    // cause another mail, even when Stripe retries days later.
    uncertain: (claim, reason) => update(claim, { last_error: reason }),
  });
}

export async function notifyRefundsForCharge(chargeId: string, eventId: string): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production' || !refundEmailCutoff()) return;
  // Do not trust the truncated embedded charge.refunds list.
  for await (const refund of stripe.refunds.list({ charge: chargeId, limit: 100 })) {
    if (refund.created >= refundEmailCutoff() && refund.status === 'succeeded') await sendRefundNotification(refund.id, eventId);
  }
}
