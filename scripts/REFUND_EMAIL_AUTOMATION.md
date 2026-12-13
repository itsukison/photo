# Refund email automation

Stripe's signed `refund.created`, `refund.updated`, and existing `charge.refunded`
events trigger this server workflow immediately. There is no local scheduler.
Only current Stripe refunds with `status=succeeded` on live captured payments are
eligible. Pending, failed, canceled and sandbox refunds do not send mail.

## Enable

1. Use the existing `processed_stripe_events` event journal. No schema changes or
   additional Supabase account are required. Delivery records store opaque IDs,
   state and a payload SHA-256 digest; no customer email/body is stored here.
2. Generate and save server-only `REFUND_EMAIL_ACTIVATION_KEY` once as 64 random
   hex characters in the existing Vercel project. Do not rotate it casually.
3. Deploy this commit to the existing Studio ON production Vercel project.
4. Preserve all existing events on Stripe endpoint
   `we_1TSApYC8gCS49EbIpU3cFmtk` and add `refund.created`, `refund.updated`.
5. Once production and subscriptions are ready, insert one permanent journal row:
   `event_id = studio-on:refund-email:activation:<activation key>` and
   `event_type = studio-on.refund-email.activated.v1`. Let the DB set `processed_at`.
   Only refunds created from the next whole second are eligible. Never insert a
   past timestamp or reset this marker on redeployment. No marker/key means off.
   Preview deployments never send customer refunds, even when the marker exists.
6. Authenticated `GET /api/internal/refund-email/health` checks Stripe, the
   subscription, recent eligibility, sender and ledger without sending mail.
   It uses the existing server service-role bearer credential, never a URL token.

## Content and recipients

The approved cancellation/refund template uses actual Stripe captured and refund
amounts, including discounts. Each actual refund ID has its own email/subject.
Partial refunds explicitly say partial refund. Cancellation/rebooking wording is
included only when the canonical Membercheck booking is canceled or `completed`
(the owner's refunded booking state). This service never cancels/refunds a booking.

Lookup uses exact Stripe charge/payment IDs from Membercheck, with metadata
consistency checks. An unlinked additional payment uses its Stripe payment
reference and billing/receipt email; it never guesses a reservation from an amount,
email or calendar slot. Conflicting IDs or missing recipient emails fail for review.

Sender is the existing verified `RESEND_FROM_EMAIL`. Owner
`studio.on.snap@gmail.com` is CC'd (unless already the recipient) and receives
replies. Arial 12px, no reply/reference headers, and unique subject/entity IDs keep
different refund notices separate from confirmations.

## Permanent duplicate protection

`processed_stripe_events.event_id` is unique. The namespace
`studio-on:refund-email:<Stripe refund ID>` cannot collide with Stripe's `evt_`
ingestion records or the separate booking confirmation ledger. An atomic claim
precedes every send, independently of the confirmation email ledger. Concurrent
refund/charge events, duplicate events and out-of-order delivery converge on one
claim. Resend also receives a stable idempotency key. Explicitly rejected sends
can retry only the identical payload (verified by its digest) via an exact-state
compare-and-set. An edited payload requires manual review. A `sending`
claim **never expires**. Timeout, malformed provider result, or lost DB receipt
is held for provider reconciliation, even after Resend's idempotency window.

Do not delete claims or mark them retryable to force a resend. Verify the provider
receipt before manual reconciliation. Never trigger a real refund to test mail.
The activation row uses a private namespace so callers of the legacy public event
RPC cannot guess it before activation. No new SQL functions/grants are added.

Validation: `node --test tests/booking-confirmation.test.mjs tests/booking-calendar.test.mjs tests/refund-email.test.mjs` and `npx tsc --noEmit`.
