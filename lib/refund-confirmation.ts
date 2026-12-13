import { escapeEmailHtml, type EmailContent } from './booking-confirmation';

export type RefundNotice = {
  refundId: string;
  paymentId: string;
  reference?: string | null;
  bookingStatus?: string | null;
  originalCents: number;
  refundCents: number;
  currency: string;
};

export type RefundFacts = {
  id: string;
  chargeId: string | null;
  paymentId: string | null;
  created: number;
  status: string | null;
  amount: number;
  currency: string;
};

export function refundIneligibility(refund: RefundFacts, charge: {
  id: string; paymentId: string | null; livemode: boolean; paid: boolean;
  captured: boolean; amountCaptured: number; currency: string;
}, cutoff: number): string | null {
  if (!Number.isSafeInteger(cutoff) || cutoff <= 0) return 'disabled';
  if (refund.created < cutoff) return 'historical-refund';
  if (!charge.livemode) return 'test-mode';
  if (refund.status !== 'succeeded') return 'refund-not-completed';
  if (refund.chargeId !== charge.id || refund.paymentId !== charge.paymentId) return 'refund-payment-mismatch';
  if (!charge.paid || !charge.captured) return 'payment-not-captured';
  if (refund.currency !== charge.currency || !/^[a-z]{3}$/.test(refund.currency)) return 'currency-mismatch';
  if (!Number.isSafeInteger(refund.amount) || !Number.isSafeInteger(charge.amountCaptured) || refund.amount <= 0 || refund.amount > charge.amountCaptured) return 'invalid-refund-amount';
  return null;
}

export function refundBookingStatus(status: string | null | undefined): string | null {
  // In Membercheck, "completed" is the owner's refunded/canceled state.
  if (['cancelled', 'canceled', 'completed'].includes(status ?? '')) return 'Canceled';
  if (['confirmed', 'pending_confirmation'].includes(status ?? '')) return 'Confirmed';
  return null;
}

function money(cents: number, currency: string): string {
  // Stripe uses zero-decimal minor units for these currencies, and two otherwise.
  const zeroDecimal = new Set(['BIF','CLP','DJF','GNF','JPY','KMF','KRW','MGA','PYG','RWF','UGX','VND','VUV','XAF','XOF','XPF']);
  const digits = zeroDecimal.has(currency) ? 0 : new Set(['BHD','JOD','KWD','OMR','TND']).has(currency) ? 3 : 2;
  return `${currency === 'USD' ? '$' : ''}${(cents / 10 ** digits).toFixed(digits)} ${currency}`;
}

export function renderRefundConfirmation(notice: RefundNotice): EmailContent {
  if (!/^re_[A-Za-z0-9]+$/.test(notice.refundId) || !/^(pi|ch)_[A-Za-z0-9]+$/.test(notice.paymentId)) throw new Error('Invalid Stripe identifiers');
  if (!Number.isSafeInteger(notice.originalCents) || !Number.isSafeInteger(notice.refundCents) || notice.refundCents <= 0 || notice.refundCents > notice.originalCents || !/^[a-z]{3}$/.test(notice.currency)) throw new Error('Invalid refund amounts');
  const canceled = Boolean(notice.reference) && refundBookingStatus(notice.bookingStatus) === 'Canceled';
  const partial = notice.refundCents < notice.originalCents;
  const currency = notice.currency.toUpperCase();
  const opening = canceled
    ? `This email confirms that your booking has been successfully canceled and your ${partial ? 'partial refund' : 'refund'} has been processed.`
    : `This email confirms that your ${partial ? 'partial refund' : 'refund'} has been processed successfully.`;
  const label = notice.reference ? 'Booking Reference' : 'Payment Reference';
  const reference = notice.reference || notice.paymentId;
  const status = refundBookingStatus(notice.bookingStatus);
  const details = [
    [label, reference],
    ...(notice.reference && status ? [['Booking Status', status]] : []),
    ['Refund Status', `Completed${partial ? ' (Partial Refund)' : ''}`],
    ['Original Payment', money(notice.originalCents, currency)],
    ['Refund Amount', money(notice.refundCents, currency)],
  ];
  const timing = 'Your refund has been issued successfully. Depending on your bank or card issuer, it may take 1–14 business days for the refunded amount to appear in your account.';
  const policy = 'This cancellation is final and cannot be reversed once the refund has been processed.';
  const rebooking = 'If you wish to book another photoshoot, please make a new reservation through our official website.';
  const signature = 'Best,\nStudio ON\n📧 studio.on.snap@gmail.com\nIG: @studio.on.snap\nTikTok: @studio.on.snap';
  const text = ['Dear Customer,', opening, 'BOOKING & REFUND DETAILS', details.map(([key,value]) => `${key}: ${value}`).join('\n'), '---', 'IMPORTANT INFORMATION', `Refund Processing Time\n${timing}`, ...(canceled ? [`Cancellation Policy\n${policy}`, `Rebooking\n${rebooking}`] : []), 'No further action is required.', 'Thank you for choosing Studio ON.', signature].join('\n\n');
  const e = escapeEmailHtml;
  const p = (s: string) => `<p style="margin:0 0 20px">${s}</p>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#222">${p('Dear Customer,')}${p(e(opening))}${p('<strong>BOOKING &amp; REFUND DETAILS</strong>')}${p(details.map(([key,value]) => `<strong>${e(key)}:</strong> ${e(value)}`).join('<br>'))}<hr style="border:0;border-top:1px solid #ddd;margin:20px 0">${p('<strong>IMPORTANT INFORMATION</strong>')}${p(`<strong>Refund Processing Time</strong><br>${e(timing).replace('1–14 business days','<strong>1–14 business days</strong>')}`)}${canceled ? p(`<strong>Cancellation Policy</strong><br>${policy}`) + p(`<strong>Rebooking</strong><br>${rebooking}`) : ''}${p('No further action is required.')}${p('Thank you for choosing Studio ON.')}<p style="margin:0">Best,<br><strong>Studio ON</strong><br>📧 <a href="mailto:studio.on.snap@gmail.com">studio.on.snap@gmail.com</a><br>IG: @studio.on.snap<br>TikTok: @studio.on.snap</p></div>`;
  return {
    subject: `Studio ON - ${canceled ? 'Booking Cancellation & Refund' : 'Refund'} Confirmation — ${reference} — ${notice.refundId}`,
    text, html, headers: { 'X-Entity-Ref-ID': `studio-on-refund-${notice.refundId}` },
  };
}
