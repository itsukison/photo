import { addDays, differenceInCalendarDays, format, startOfDay } from 'date-fns';

export const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');
export const firstBookingDay = (now = new Date()) => addDays(startOfDay(now), 2);

// Missing = pending, null = failed. Only a successful empty list means closed.
export type Availability = Partial<Record<string, string[] | null>>;

export function readSlots(data: unknown): string[] {
  if (!Array.isArray(data) || !data.every(time => typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
    throw new Error('Invalid time slots');
  }
  return [...new Set<string>(data)].sort();
}

export function nearbyDates(days: Date[], results: Availability, target: Date) {
  return days.filter(day => results[dayKey(day)]?.length)
    .sort((a, b) => Math.abs(differenceInCalendarDays(a, target)) - Math.abs(differenceInCalendarDays(b, target))
      || b.getTime() - a.getTime())
    .slice(0, 3);
}

// The authenticated RPC takes one date. Bound concurrent work and stop the
// queue as soon as the viewer leaves this month or changes location.
export async function checkDays(
  dates: string[],
  signal: AbortSignal,
  fetchSlots: (date: string, signal: AbortSignal) => Promise<string[]>,
  publish: (date: string, slots: string[] | null) => void,
) {
  let cursor = 0;
  let failures = 0;
  async function worker() {
    while (!signal.aborted && cursor < dates.length) {
      const date = dates[cursor++];
      const slots = await fetchSlots(date, signal).catch(() => null);
      if (signal.aborted) return;
      publish(date, slots);
      failures = slots === null ? failures + 1 : 0;
      // Avoid a month of timeouts or rejected requests during an outage.
      // The remaining days stay unknown and can be retried together.
      if (failures >= 3) {
        while (cursor < dates.length) publish(dates[cursor++], null);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, dates.length) }, worker));
}

// Let closed or failed checks pass, but don't preview a later date while
// an earlier one is still loading. This keeps times stable under a finger.
export function firstOpening(days: Date[], results: Availability) {
  for (const day of days) {
    const slots = results[dayKey(day)];
    if (slots === undefined) break;
    if (slots?.length) return day;
  }
  return null;
}
