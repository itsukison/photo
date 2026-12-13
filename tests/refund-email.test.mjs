import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import * as confirmation from '../lib/booking-confirmation.ts';
import * as uuid from 'uuid';

const require = createRequire(import.meta.url);
const ts = require('typescript');
function load(file, dependencies, globals = {}) {
  const code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, require: name => name in dependencies ? dependencies[name] : require(name), console, ...globals });
  return module.exports;
}
const template = load('../lib/refund-confirmation.ts', { './booking-confirmation': confirmation });
const booking = { id: '9f0013b1-22a5-4dbf-82ec-a921eb1f1077', reference: 'SHN-EXAMPLE', client_email: 'guest@example.com', status: 'cancelled', stripe_charge_id: 'ch_example', stripe_payment_intent_id: 'pi_example' };
const refund = { id: 're_example', charge: 'ch_example', payment_intent: 'pi_example', created: 200, status: 'succeeded', amount: 15000, currency: 'usd' };
const charge = { id: 'ch_example', payment_intent: 'pi_example', livemode: true, paid: true, captured: true, amount_captured: 15000, currency: 'usd', metadata: { booking_id: booking.id, booking_reference: booking.reference }, billing_details: { email: 'guest@example.com' } };
const deliveryState = row => JSON.parse(row.event_type.slice('studio-on.refund-email.v1:'.length));

function runtime(options = {}) {
  const rows = new Map(), sends = [], writes = [];
  const currentBooking = options.booking === null ? null : { ...booking, ...options.booking };
  const currentRefund = { ...refund, ...options.refund };
  const currentCharge = { ...charge, ...options.charge };
  class Query {
    constructor(table) { this.table = table; this.filters = []; this.action = 'select'; }
    select() { return this; }
    eq(key, value) { this.filters.push([key, value]); return this; }
    single() { this.one = true; return this; }
    maybeSingle() { this.one = true; return this; }
    insert(value) { this.action = 'insert'; this.value = structuredClone(value); return this; }
    update(value) { this.action = 'update'; this.value = structuredClone(value); return this; }
    then(resolve, reject) {
      try {
        const matches = row => this.filters.every(([key, value]) => row[key] === value);
        let result;
        if (this.table === 'bookings') result = { data: currentBooking && matches(currentBooking) ? [structuredClone(currentBooking)] : [], error: null };
        else if (this.action === 'insert') {
          if (rows.has(this.value.event_id)) result = { data: null, error: { code: '23505' } };
          else { rows.set(this.value.event_id, this.value); writes.push('insert'); result = { data: null, error: null }; }
        } else if (this.action === 'update') {
          if (options.lostReceipt && deliveryState(this.value).s === 'sent') throw new Error('DB receipt lost');
          const changed = [...rows.values()].filter(matches);
          changed.forEach(row => Object.assign(row, this.value));
          writes.push('update'); result = { data: changed.map(row => ({ event_id: row.event_id })), error: null };
        } else if (this.filters.some(([key,value]) => key === 'event_id' && value === 'studio-on:refund-email:activation:' + 'a'.repeat(64))) {
          result = { data: options.disabled ? null : { event_type: options.activationType || 'studio-on.refund-email.activated.v1', processed_at: options.activationAt || '1970-01-01T00:01:40.000Z' }, error: null };
        } else {
          const found = [...rows.values()].filter(matches).map(row => structuredClone(row));
          result = { data: this.one ? found[0] : found, error: null };
        }
        return Promise.resolve(result).then(resolve, reject);
      } catch (error) { return Promise.reject(error).then(resolve, reject); }
    }
  }
  const stripe = {
    refunds: { retrieve: async () => structuredClone(currentRefund), list: async function* () { yield structuredClone(currentRefund); } },
    charges: { retrieve: async () => structuredClone(currentCharge) },
    paymentIntents: { retrieve: async () => ({ id: 'pi_example', metadata: currentCharge.metadata }) },
  };
  const service = load('../lib/refund-email.ts', {
    'server-only': {}, uuid, '@/lib/stripe': { stripe }, '@/lib/supabase-server': { getAdminSupabase: () => ({ from: name => new Query(name) }) },
    '@/lib/booking-confirmation': confirmation, '@/lib/refund-confirmation': template,
  }, {
    process: { env: { VERCEL_ENV: options.environment || 'production', REFUND_EMAIL_ACTIVATION_KEY: 'a'.repeat(64), RESEND_API_KEY: 'test-not-a-real-key', RESEND_FROM_EMAIL: 'bookings@studio-on.org' } },
    AbortSignal,
    fetch: async (url, request) => {
      assert.equal(url, 'https://api.resend.com/emails');
      sends.push({ payload: JSON.parse(request.body), key: request.headers['Idempotency-Key'] });
      if (options.timeout) throw new Error('Uncertain network result');
      const rejected = options.rejectFirst && sends.length === 1;
      return { ok: !rejected, status: rejected ? 422 : 200, json: async () => rejected ? { message: 'Explicitly rejected' } : { id: 'provider-receipt' } };
    },
  });
  return { service, rows, sends, writes, currentBooking, currentRefund };
}

test('full canceled refund uses the approved body, true paid amount, small font and individual thread', () => {
  const content = template.renderRefundConfirmation({ refundId: 're_example', paymentId: 'pi_example', reference: 'SHN-EXAMPLE', bookingStatus: 'completed', originalCents: 12500, refundCents: 12500, currency: 'usd' });
  assert.match(content.text, /booking has been successfully canceled and your refund has been processed/);
  assert.match(content.text, /Booking Status: Canceled/);
  assert.match(content.text, /Original Payment: \$125.00 USD\nRefund Amount: \$125.00 USD/);
  assert.match(content.text, /1–14 business days/);
  assert.match(content.text, /This cancellation is final and cannot be reversed/);
  assert.match(content.html, /font-size:12px/);
  assert.match(content.html, /<strong>1–14 business days<\/strong>/);
  assert.deepEqual(Object.keys(content.headers), ['X-Entity-Ref-ID']);
  assert.ok(!content.html.includes('gmail_quote'));
  const next = template.renderRefundConfirmation({ refundId: 're_other', paymentId: 'pi_example', reference: 'SHN-EXAMPLE', bookingStatus: 'completed', originalCents: 12500, refundCents: 12500, currency: 'usd' });
  assert.notEqual(next.subject, content.subject);
  assert.notEqual(next.headers['X-Entity-Ref-ID'], content.headers['X-Entity-Ref-ID']);
});

test('partial refund preserves active booking; canceled partial refund still describes its actual cancellation', () => {
  const notice = { refundId: 're_partial', paymentId: 'pi_example', reference: 'SHN-EXAMPLE', bookingStatus: 'confirmed', originalCents: 15000, refundCents: 3000, currency: 'usd' };
  const active = template.renderRefundConfirmation(notice);
  assert.match(active.text, /partial refund has been processed successfully/);
  assert.match(active.text, /Booking Status: Confirmed/);
  assert.match(active.text, /Refund Amount: \$30.00 USD/);
  assert.doesNotMatch(active.text, /Cancellation Policy|This cancellation is final|Rebooking|successfully canceled/);
  assert.match(template.renderRefundConfirmation({ ...notice, bookingStatus: 'cancelled' }).text, /successfully canceled and your partial refund/);
});

test('pending, failed, canceled, historic and sandbox refunds never create a send claim', async () => {
  for (const options of [{ disabled: true }, { refund: { status: 'pending' } }, { refund: { status: 'failed' } }, { refund: { status: 'canceled' } }, { refund: { created: 99 } }, { charge: { livemode: false } }, { environment: 'preview' }, { refund: { payment_intent: 'pi_wrong' } }, { refund: { amount: 15001 } }]) {
    const rt = runtime(options);
    assert.equal(await rt.service.sendRefundNotification('re_example', 'evt_one'), 'skipped');
    assert.equal(rt.sends.length, 0); assert.equal(rt.writes.length, 0);
  }
});

test('activation uses a permanent forward boundary and rejects an invalid marker', async () => {
  const old = runtime({ activationAt: '1970-01-01T00:01:40.200Z', refund: { created: 100 } });
  assert.equal(await old.service.refundEmailCutoff(), 101);
  assert.equal(await old.service.sendRefundNotification('re_example','evt_old'), 'skipped');
  assert.equal(old.sends.length, 0);
  const next = runtime({ activationAt: '1970-01-01T00:01:40.200Z', refund: { created: 101 } });
  assert.equal(await next.service.sendRefundNotification('re_example','evt_new'), 'sent');
  const invalid = runtime({ activationType: 'unverified-event' });
  await assert.rejects(invalid.service.sendRefundNotification('re_example','evt_invalid'));
  assert.equal(invalid.sends.length, 0);
});

test('simultaneous charge and refund events deliver once, with owner CC and a permanent receipt', async () => {
  const rt = runtime();
  await Promise.all([rt.service.sendRefundNotification('re_example', 'evt_refund'), rt.service.notifyRefundsForCharge('ch_example', 'evt_charge')]);
  await rt.service.sendRefundNotification('re_example', 'evt_duplicate');
  assert.equal(rt.sends.length, 1); assert.equal(rt.rows.size, 1);
  assert.equal(deliveryState([...rt.rows.values()][0]).s, 'sent');
  assert.equal(deliveryState([...rt.rows.values()][0]).r, 'provider-receipt');
  assert.doesNotMatch(JSON.stringify([...rt.rows.values()]), /guest@example.com|Dear Customer|SHN-EXAMPLE/);
  assert.deepEqual(rt.sends[0].payload.to, ['guest@example.com']);
  assert.deepEqual(rt.sends[0].payload.cc, ['studio.on.snap@gmail.com']);
  assert.equal(rt.sends[0].key, 'studio-on-refund-re_example');
});

test('uncertain send or receipt persistence is permanently held when Stripe retries', async () => {
  for (const options of [{ timeout: true }, { lostReceipt: true }]) {
    const rt = runtime(options);
    await assert.rejects(rt.service.sendRefundNotification('re_example', 'evt_one'));
    assert.equal(await rt.service.sendRefundNotification('re_example', 'evt_retry'), 'skipped');
    assert.equal(rt.sends.length, 1); assert.equal(deliveryState([...rt.rows.values()][0]).s, 'sending');
  }
});

test('explicit provider rejection retries an identical payload; a different refund gets its own receipt', async () => {
  const rt = runtime({ rejectFirst: true });
  await assert.rejects(rt.service.sendRefundNotification('re_example', 'evt_one'));
  await rt.service.sendRefundNotification('re_example', 'evt_two');
  assert.deepEqual(rt.sends[0], rt.sends[1]);
  rt.currentRefund.id = 're_another'; rt.currentRefund.amount = 1000;
  await rt.service.sendRefundNotification('re_another', 'evt_three');
  assert.equal(rt.sends.length, 3); assert.equal(rt.rows.size, 2);
});

test('a rejected payload cannot be retried with edited booking/customer details', async () => {
  const rt = runtime({ rejectFirst: true });
  await assert.rejects(rt.service.sendRefundNotification('re_example', 'evt_one'));
  rt.currentBooking.status = 'confirmed';
  await assert.rejects(rt.service.sendRefundNotification('re_example', 'evt_two'), /changed/);
  assert.equal(rt.sends.length, 1);
  assert.equal(deliveryState([...rt.rows.values()][0]).s, 'failed');
});

test('an unlinked additional payment gets a refund notice without inventing a canceled reservation', async () => {
  const rt = runtime({ booking: null, refund: { amount: 5000 } });
  await rt.service.sendRefundNotification('re_example', 'evt_one');
  const content = rt.sends[0].payload.text;
  assert.match(content, /Payment Reference: pi_example/);
  assert.match(content, /Refund Amount: \$50.00 USD/);
  assert.doesNotMatch(content, /Booking Status|Cancellation Policy|SHN-|successfully canceled/);
});

test('read-only preview never sends or claims; a conflicting booking or missing recipient requires review', async () => {
  const rt = runtime();
  assert.equal((await rt.service.previewRefundNotification('re_example')).reason, null);
  assert.equal(rt.writes.length, 0); assert.equal(rt.sends.length, 0);
  for (const options of [{ booking: { stripe_charge_id: 'ch_other' } }, { booking: null, charge: { billing_details: { email: null } } }]) {
    const invalid = runtime(options);
    await assert.rejects(invalid.service.sendRefundNotification('re_example', 'evt_one'));
    assert.equal(invalid.sends.length, 0); assert.equal(invalid.writes.length, 0);
  }
});

test('health requires authorization and a real JSON ledger read, including an empty existing table', async () => {
  for (const exists of [false, true]) {
    let reads = 0;
    const health = load('../app/api/internal/refund-email/health/route.ts', {
      'next/server': { NextResponse: { json: (body, options = {}) => ({ body, status: options.status ?? 200 }) } },
      '@/lib/supabase-server': { getAdminSupabase: () => ({ from: () => ({ select: () => ({ like: () => ({ limit: async () => { reads++; return exists ? { data: [], error: null, count: 0 } : { data: null, error: { code: 'PGRST205' }, count: null }; } }) }) }) }) },
      '@/lib/stripe': { stripe: { refunds: { list: async () => ({ data: [] }) }, webhookEndpoints: { retrieve: async () => ({ status: 'enabled', url: 'https://www.studio-on.org/api/webhooks/stripe', enabled_events: ['charge.refunded','refund.created','refund.updated'] }) } } },
      '@/lib/booking-confirmation': confirmation,
      '@/lib/refund-email': { REFUND_DELIVERY_PREFIX: 'studio-on:refund-email:', refundEmailCutoff: () => 100, previewRefundNotification: () => { throw new Error('Not expected'); } },
    }, { process: { env: { SUPABASE_SERVICE_ROLE_KEY: 'private-test-only', RESEND_FROM_EMAIL: 'bookings@studio-on.org' } }, Buffer });
    assert.equal((await health.GET({ headers: new Headers() })).status, 401);
    assert.equal(reads, 0);
    const result = await health.GET({ headers: new Headers({ authorization: 'Bearer private-test-only' }) });
    assert.equal(result.status, 200); assert.equal(result.body.ledgerReady, exists);
    assert.equal(reads, 1);
  }
});
