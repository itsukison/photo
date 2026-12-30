import { useEffect, useState } from 'react';
import { addMonths, eachDayOfInterval, endOfMonth, format, startOfMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { checkDays, dayKey, firstBookingDay, firstOpening, nearbyDates, type Availability } from '@/lib/date-availability';
import { Skeleton, TimeSlotsSkeleton } from '@/components/ui/Skeleton';
import { getSlots } from './getSlots';

type Selection = { date: Date | null; time: string | null; extraDuration: number };
type Props = Selection & {
  locationId: string;
  duration: number;
  selectedSlots: string[] | null | undefined;
  retrySelection: () => void;
  update: (change: Partial<Selection>) => void;
  onContinue: () => void;
};

const control = 'inline-flex size-11 items-center justify-center rounded-full hover:enabled:bg-black/5 disabled:opacity-25';
const tile = 'min-h-12 rounded-xl border text-base font-medium transition-colors motion-reduce:transition-none';
const idle = 'border-black/15 bg-white hover:border-black/50';

function calendarPage(start: Date, minimum: Date, skipEmpty = false) {
  const month = startOfMonth(start);
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const keys = days.filter(day => day >= minimum).map(dayKey);
  return { month, days, keys, skipEmpty };
}

export default function DateTimePicker({
  locationId, duration, date, time, extraDuration, selectedSlots, retrySelection, update, onContinue,
}: Props) {
  const earliest = firstBookingDay();
  const [page, setPage] = useState(() => calendarPage(date ?? earliest, earliest, !date && earliest.getDate() > 1));
  const [results, setResults] = useState<Availability>({});
  const { month, days } = page;
  const selectedKey = date && dayKey(date);

  // Changing dates resets the extension. Other dates therefore always show
  // availability for the base plan, while the selected day uses its full length.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let allClosed = true;
    void checkDays(page.keys, signal,
      (key, signal) => getSlots(key, locationId, duration, signal),
      (key, slots) => {
        if (slots?.length !== 0) allClosed = false;
        setResults(prev => ({ ...prev, [key]: slots }));
      },
    ).then(() => {
      if (!signal.aborted && page.skipEmpty && allClosed) {
        setPage(calendarPage(addMonths(page.month, 1), firstBookingDay()));
        setResults({});
      }
    });
    return () => controller.abort();
  }, [page, locationId, duration]);

  const checking = !!date && selectedSlots === undefined;
  const slotsByDay = { ...results };
  // Keep the matching base preview in place while verifying a tap. Never
  // substitute it for the response needed to enable Continue.
  if (selectedKey && (!checking || extraDuration)) slotsByDay[selectedKey] = selectedSlots;
  const eligible = days.filter(day => day >= earliest);
  const failed = eligible.filter(day => slotsByDay[dayKey(day)] === null);
  const loading = eligible.some(day => slotsByDay[dayKey(day)] === undefined);
  const active = date ?? firstOpening(eligible, slotsByDay);
  const slots = active ? slotsByDay[dayKey(active)] : undefined;
  const waitingForTimes = slots === undefined && (checking || (!active && loading));
  const alternatives = active && slots?.length === 0 ? nearbyDates(eligible, slotsByDay, active) : [];
  const valid = !!(date && time && selectedSlots?.includes(time));
  const retryButton = (
    <button type="button" onClick={retryFailed} className="min-h-11 px-2 font-semibold underline underline-offset-4">
      Retry
    </button>
  );

  function changeMonth(delta: number) {
    setPage(calendarPage(addMonths(month, delta), earliest));
    setResults({});
    update({ date: null, time: null, extraDuration: 0 });
  }

  function choose(day: Date, start: string | null = null) {
    if (selectedKey && !extraDuration && selectedSlots !== undefined && dayKey(day) !== selectedKey) {
      setResults(prev => ({ ...prev, [selectedKey]: selectedSlots }));
    }
    update({ date: day, time: start, extraDuration: dayKey(day) === selectedKey ? extraDuration : 0 });
  }

  function retryFailed() {
    if (selectedSlots === null) retrySelection();
    const keys = eligible.map(dayKey).filter(key => key !== selectedKey && !results[key]);
    setResults(prev => Object.fromEntries(Object.entries(prev).filter(([, value]) => value !== null)));
    setPage({ ...page, keys, skipEmpty: false });
  }

  return (
    <section className="[&_button]:touch-manipulation [&_button:enabled]:cursor-pointer [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button]:scroll-mt-24">
      <h2 className="mb-4 text-2xl font-bold tracking-tight md:mb-7 md:text-3xl">Date &amp; time</h2>
      <div className="grid gap-5 md:grid-cols-2 md:gap-10">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 aria-live="polite" className="text-lg font-semibold tracking-tight">{format(month, 'MMMM yyyy')}</h3>
            <div className="-mr-2 flex gap-2">
              <button type="button" aria-label="Previous month" className={control}
                disabled={month <= startOfMonth(earliest)} onClick={() => changeMonth(-1)}><ChevronLeft size={21} /></button>
              <button type="button" aria-label="Next month" className={control}
                onClick={() => changeMonth(1)}><ChevronRight size={21} /></button>
            </div>
          </div>
          <div role="group" aria-label="Session date, at least 48 hours in advance" className="grid grid-cols-7 text-center tabular-nums max-[339px]:-mx-3">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
              <span key={day} aria-hidden="true" className="pb-2 text-xs font-medium text-black/60">{day}</span>
            ))}
            {days.map(day => {
              const key = dayKey(day);
              const times = slotsByDay[key];
              const past = day < earliest;
              const selected = active && dayKey(active) === key;
              const status = past ? 'Unavailable' : times === undefined ? 'Checking' : times === null ? 'Check failed'
                : times.length ? 'Available' : 'Unavailable';
              return (
                <button type="button" key={key} disabled={past || !times?.length}
                  aria-label={`${format(day, 'EEEE, MMMM d, yyyy')}, ${status}`}
                  aria-pressed={!!selected && !!times?.length}
                  className="group grid h-11 place-items-center rounded-full font-medium"
                  style={day.getDate() === 1 ? { gridColumnStart: day.getDay() + 1 } : undefined}
                  onClick={() => { if (key !== selectedKey) choose(day); }}>
                  <span className={`grid size-10 place-items-center rounded-full motion-safe:transition-colors ${
                    past ? 'text-black/20' : selected && (times === undefined || times?.length) ? 'bg-black text-white'
                    : times === undefined ? 'skeleton text-transparent size-5!'
                    : times === null ? 'underline decoration-dotted underline-offset-4 text-black/55'
                    : !times.length ? 'text-black/40 line-through' : 'group-hover:bg-black/5'
                  }`}>{day.getDate()}</span>
                </button>
              );
            })}
          </div>
          {failed.length > 0 && slots !== null && (
            <div role="alert" className="mt-2 flex items-center justify-between gap-2 text-sm">
              {failed.length === eligible.length ? 'Couldn’t load dates' : 'Some dates didn’t load'}
              {retryButton}
            </div>
          )}
        </div>

        <div className="border-t border-black/10 pt-4 md:border-0 md:pt-0" hidden={!active && !loading && failed.length > 0}>
          <div aria-live="polite" aria-atomic="true" className="mb-3 flex min-h-11 items-center justify-between gap-2">
            {!active && loading ? <Skeleton className="h-5 w-28 rounded-md" /> : (
              <h3 className="text-lg font-semibold tracking-tight">
                {active ? format(active, 'EEE, MMM d') : !failed.length ? 'No openings this month' : null}
              </h3>
            )}
            {(waitingForTimes || !!slots?.length) && <span className="text-sm text-black/60">Tokyo time</span>}
          </div>
          {waitingForTimes && <TimeSlotsSkeleton />}
          {checking && !waitingForTimes && <span role="status" className="sr-only">Checking availability</span>}
          {slots === null && (
            <div role="alert" className="flex items-center justify-between gap-2 text-sm">
              Couldn’t load times
              {retryButton}
            </div>
          )}
          {active && !!slots?.length && (
            <div className="grid grid-cols-3 gap-2 tabular-nums" aria-busy={checking} role="group" aria-label="Start time in Tokyo">
              {slots.map(start => (
                <button type="button" key={start} aria-pressed={time === start} onClick={() => choose(active, start)}
                  className={`${tile} ${time === start ? 'border-transparent bg-black text-white' : idle}`}>{start}</button>
              ))}
            </div>
          )}
          {slots?.length === 0 && (
            <div role="status">
              <p className="mb-3 text-sm">{extraDuration ? 'No times for this length' : 'No times available'}</p>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Nearby open dates">
                {alternatives.map(day => (
                  <button type="button" key={dayKey(day)} className={`${tile} ${idle}`} onClick={() => choose(day)}>
                    {format(day, 'MMM d')}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!loading && !failed.length && (!active || (slots?.length === 0 && !alternatives.length)) && (
            <button type="button" className={`${tile} ${idle} w-full`} onClick={() => changeMonth(1)}>
              Check {format(addMonths(month, 1), 'MMMM')}
            </button>
          )}
          {(time || extraDuration > 0) && (
            <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4">
              <div>
                <div className="font-medium">Extra time</div>
                <div className="text-sm text-black/60">+$100 per 30 min</div>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Remove 30 minutes" className={control} disabled={!extraDuration}
                  onClick={() => update({ extraDuration: Math.max(0, extraDuration - 30) })}><Minus size={18} /></button>
                <span aria-live="polite" className="min-w-14 text-center text-sm font-medium">{extraDuration} min</span>
                <button type="button" aria-label="Add 30 minutes" className={control} disabled={!valid}
                  onClick={() => update({ extraDuration: extraDuration + 30 })}><Plus size={18} /></button>
              </div>
            </div>
          )}
          {((!active && loading) || (active && slots !== null && slots?.length !== 0)) && (
            <button type="button" disabled={!valid} onClick={onContinue}
              className="mt-6 min-h-12 w-full rounded-xl bg-black font-medium text-white hover:enabled:bg-black/85 disabled:bg-black/10 disabled:text-black/45">
              Continue
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
