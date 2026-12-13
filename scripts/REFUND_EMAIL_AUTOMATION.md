# Refund email automation

Stripe's signed `refund.created`, `refund.updated`, and existing `charge.refunded`
events trigger this server workflow immediately. There is no local scheduler.
Only current Stripe refunds with `status=succeeded` on live captured payments are
eligible. Pending, failed, canceled and sandbox refunds do not send mail.

## Enable

1. Apply `supabase/migrations/20261214000100_refund_email_notifications.sql` in the
   existing Membercheck database. RLS denies anonymous/authenticated users access.
2. Set production `REFUND_EMAIL_START_UNIX` to the activation Unix timestamp.
   Earlier refunds are excluded permanently. Unset/0 disables this workflow.
   Preview deployments never send refund customer mail.
3. Deploy this commit to the existing Studio ON production Vercel project.
4. Preserve all existing events on Stripe endpoint
   `we_1TSApYC8gCS49EbIpU3cFmtk` and add `refund.created`, `refund.updated`.
5. Authenticated `GET /api/internal/refund-email/health` checks Stripe, the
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

`booking_refund_email_notifications.stripe_refund_id` is unique. An atomic claim
precedes every send, independently of the confirmation email ledger. Concurrent
refund/charge events, duplicate events and out-of-order delivery converge on one
claim. Resend also receives a stable idempotency key. Explicitly rejected sends
can retry the frozen original payload via a token compare-and-set. A `sending`
claim **never expires**. Timeout, malformed provider result, or lost DB receipt
is held for provider reconciliation, even after Resend's idempotency window.

Do not delete claims or mark them retryable to force a resend. Verify the provider
receipt before manual reconciliation. Never trigger a real refund to test mail.

Validation: `node --test tests/booking-confirmation.test.mjs tests/booking-calendar.test.mjs tests/refund-email.test.mjs` and `npx tsc --noEmit`.
