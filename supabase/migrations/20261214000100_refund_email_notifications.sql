-- Independent of booking confirmations: one permanent claim per actual refund.
create table public.booking_refund_email_notifications (
  id uuid primary key,
  stripe_refund_id text not null unique,
  stripe_charge_id text not null,
  stripe_payment_intent_id text,
  booking_id uuid references public.bookings(id) on delete set null,
  recipient_email text not null,
  original_amount integer not null check (original_amount > 0),
  refund_amount integer not null check (refund_amount > 0 and refund_amount <= original_amount),
  currency text not null,
  payload jsonb not null,
  stripe_event_id text not null,
  status text not null check (status in ('sending', 'sent', 'failed')),
  attempt_token uuid not null,
  attempt_count integer not null default 1,
  resend_email_id text,
  last_error text,
  attempted_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.booking_refund_email_notifications enable row level security;
revoke all on table public.booking_refund_email_notifications from public, anon, authenticated;
grant select, insert, update on table public.booking_refund_email_notifications to service_role;
comment on table public.booking_refund_email_notifications is
  'Server-only permanent refund mail receipts. Sending never expires; uncertain provider outcomes require reconciliation.';
