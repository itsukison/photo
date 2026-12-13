import 'server-only';

import { createHash, randomUUID } from 'node:crypto';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { getAdminSupabase } from '@/lib/supabase-server';
import { deliverClaimedEmail, normalizeResendSender, type DeliveryClaim } from '@/lib/booking-confirmation';
import { refundIneligibility, renderRefundConfirmation, type RefundFacts } from '@/lib/refund-confirmation';

const OWNER = 'studio.on.snap@gmail.com';
// Existing server event journal, with a separate namespace from Stripe evt_ IDs.
// Only opaque delivery state and a payload hash are stored, never customer data.
const TABLE = 'processed_stripe_events';
export const REFUND_DELIVERY_PREFIX = 'studio-on:refund-email:';
export const REFUND_ACTIVATION_TYPE = 'studio-on.refund-email.activated.v1';
const STATE_PREFIX = 'studio-on.refund-email.v1:';
type DeliveryState = { s: 'sending' | 'sent' | 'failed'; t: string; n: number; p: string; v?: string; r?: string; e?: 'explicit-rejection' | 'uncertain' };
function decodeState(value: string): DeliveryState {
  if (!value.startsWith(STATE_PREFIX)) throw new Error('Unrecognized refund delivery record');
  const state = JSON.parse(value.slice(STATE_PREFIX.length)) as DeliveryState;
  if (!['sending','sent','failed'].includes(state.s) || typeof state.t !== 'string' || !Number.isSafeInteger(state.n) || state.n < 1 || !/^[a-f0-9]{64}$/.test(state.p)) throw new Error('Invalid refund delivery record');
  return state;
}
function encodeState(state: DeliveryState): string { return STATE_PREFIX + JSON.stringify(state); }
const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
type Booking = { id: string; reference: string; client_email: string; status: string; stripe_charge_id: string | null; stripe_payment_intent_id: string | null };
type Prepared = { refund: Stripe.Refund; charge: Stripe.Charge; booking: Booking | null; recipient: string; payload: Record<string, unknown> };
export type RefundPreview = { refundId: string; status: string | null; reason: string | null; bookingReference?: string | null; originalAmount?: number; refundAmount?: number; currency?: string; subject?: unknown; recipientAvailable?: boolean };

function stripeId(value: string | { id: string } | null | undefined): string | null {
  return typeof value === 'string' ? value : value?.id ?? null;
}

export async function refundEmailCutoff(): Promise<number> {
  // A single immutable DB marker activates the already-deployed webhook at a
  // precise boundary, without emailing refunds from the deployment/setup window.
  const activationKey = process.env.REFUND_EMAIL_ACTIVATION_KEY?.trim();
  if (!activationKey || !/^[a-f0-9]{64}$/.test(activationKey)) return 0;
  // Keep the activation row unguessable to callers of the legacy event RPC.
  const activationId = `${REFUND_DELIVERY_PREFIX}activation:${activationKey}`;
  const result = await getAdminSupabase().from(TABLE).select('event_type, processed_at').eq('event_id', activationId).maybeSingle();
  if (result.error) throw new Error('Could not read refund activation boundary');
  if (!result.data) return 0;
  if (result.data.event_type !== REFUND_ACTIVATION_TYPE) throw new Error('Unrecognized refund activation record');
  const cutoff = Math.ceil(Date.parse(result.data.processed_at) / 1000);
  if (!Number.isSafeInteger(cutoff) || cutoff <= 0) throw new Error('Invalid refund activation boundary');
  return cutoff;
}

async function prepare(refundId: string): Promise<{ preview: RefundPreview; prepared?: Prepared }> {
  if (!/^re_[A-Za-z0-9]+$/.test(refundId)) throw new Error('Invalid refund ID');
  // Read current Stripe state, not an old/out-of-order webhook snapshot.
  const refund = await stripe.refunds.retrieve(refundId);
  const preview: RefundPreview = { refundId, status: refund.status, reason: null };
  const cutoff = await refundEmailCutoff();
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
  if (process.env.VERCEL_ENV !== 'production' || !await refundEmailCutoff()) return 'skipped';
  const { prepared } = await prepare(refundId);
  if (!prepared) return 'skipped';
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error('Refund mail provider is not configured');
  const { refund } = prepared;
  const supabase = getAdminSupabase();
  const id = REFUND_DELIVERY_PREFIX + refund.id;
  const payload = prepared.payload;
  const payloadHash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  let claimedState: DeliveryState;
  const update = async (claim: DeliveryClaim, values: Partial<DeliveryState>) => {
    if (claim.token !== claimedState.t || claimedState.s !== 'sending') throw new Error('Invalid refund email claim');
    const result = await supabase.from(TABLE).update({ event_type: encodeState({ ...claimedState, ...values }) })
      .eq('event_id', claim.id).eq('event_type', encodeState(claimedState)).select('event_id');
    if (result.error || result.data?.length !== 1) throw new Error('Could not persist refund email outcome');
  };
  return deliverClaimedEmail({
    claim: async () => {
      const token = randomUUID();
      const attempt: DeliveryState = { s: 'sending', t: token, n: 1, p: payloadHash, v: eventId };
      const inserted = await supabase.from(TABLE).insert({
        event_id: id, event_type: encodeState(attempt),
      });
      if (!inserted.error) { claimedState = attempt; return { id, token }; }
      if (inserted.error.code !== '23505') throw new Error('Could not claim refund email');
      const existing = await supabase.from(TABLE).select('event_type').eq('event_id', id).single();
      if (existing.error || !existing.data) throw new Error('Could not read refund delivery history');
      const previous = decodeState(existing.data.event_type);
      if (previous.s === 'sent' || previous.s === 'sending') return null;
      if (previous.s !== 'failed' || previous.e !== 'explicit-rejection') throw new Error('Refund delivery requires reconciliation');
      // A retry must recreate the identical payload for Resend idempotency. If
      // booking/email details changed, hold for review rather than guessing.
      if (previous.p !== payloadHash) throw new Error('Rejected refund email changed; delivery requires reconciliation');
      const next: DeliveryState = { ...attempt, n: previous.n + 1 };
      const retried = await supabase.from(TABLE).update({ event_type: encodeState(next) })
        .eq('event_id', id).eq('event_type', existing.data.event_type).select('event_id');
      if (retried.error) throw new Error('Could not retry rejected refund email');
      if (retried.data?.length !== 1) return null;
      claimedState = next;
      return { id, token };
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
    sent: (claim, messageId) => update(claim, { s: 'sent', r: messageId }),
    rejected: claim => update(claim, { s: 'failed', e: 'explicit-rejection' }),
    // A claimed send never expires: uncertain HTTP/provider/DB outcomes cannot
    // cause another mail, even when Stripe retries days later.
    uncertain: claim => update(claim, { e: 'uncertain' }),
  });
}

export async function notifyRefundsForCharge(chargeId: string, eventId: string): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production') return;
  const cutoff = await refundEmailCutoff();
  if (!cutoff) return;
  // Do not trust the truncated embedded charge.refunds list.
  for await (const refund of stripe.refunds.list({ charge: chargeId, limit: 100 })) {
    if (refund.created >= cutoff && refund.status === 'succeeded') await sendRefundNotification(refund.id, eventId);
  }
}
