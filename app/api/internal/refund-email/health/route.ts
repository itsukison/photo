import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase-server';
import { stripe } from '@/lib/stripe';
import { normalizeResendSender } from '@/lib/booking-confirmation';
import { refundEmailCutoff, previewRefundNotification, REFUND_DELIVERY_PREFIX } from '@/lib/refund-email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Authenticated read-only diagnostics. No claim, send, cancellation or refund.
export async function GET(request: NextRequest) {
  const expected = Buffer.from(process.env.SUPABASE_SERVICE_ROLE_KEY || '');
  const supplied = Buffer.from(request.headers.get('authorization')?.replace(/^Bearer /, '') || '');
  if (!expected.length || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    // A missing PostgREST relation may yield an empty HEAD response, so require
    // a successful JSON select rather than treating a bodyless HEAD as proof.
    const ledger = await getAdminSupabase().from('processed_stripe_events').select('event_id', { count: 'exact' }).like('event_id', REFUND_DELIVERY_PREFIX + 're_%').limit(1);
    const refunds = await stripe.refunds.list({ limit: 5 });
    const endpoint = await stripe.webhookEndpoints.retrieve('we_1TSApYC8gCS49EbIpU3cFmtk');
    const cutoff = await refundEmailCutoff();
    const previews = [];
    for (const refund of refunds.data) previews.push(await previewRefundNotification(refund.id));
    return NextResponse.json({
      version: 'refund-email-once-v2', environment: process.env.VERCEL_ENV,
      activatedFrom: cutoff ? new Date(cutoff * 1000).toISOString() : null,
      sender: normalizeResendSender(process.env.RESEND_FROM_EMAIL), cc: ['studio.on.snap@gmail.com'],
      providerConfigured: Boolean(process.env.RESEND_API_KEY),
      ledgerReady: !ledger.error && Array.isArray(ledger.data), ledgerCount: ledger.count,
      ledgerStorage: `processed_stripe_events/${REFUND_DELIVERY_PREFIX}`,
      webhook: { enabled: endpoint.status === 'enabled', url: endpoint.url, events: endpoint.enabled_events },
      recentRefunds: previews,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Refund preflight failed' }, { status: 500 });
  }
}
