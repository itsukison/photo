import { supabase } from '@/lib/supabase';
import { readSlots } from '@/lib/date-availability';

export async function getSlots(date: string, locationId: string, minutes: number, signal: AbortSignal) {
  const request = new AbortController();
  const cancel = () => request.abort();
  signal.addEventListener('abort', cancel);
  const timeout = setTimeout(cancel, 10000);
  try {
    const { data, error } = await supabase.rpc('get_available_slots', {
      p_date: date,
      p_location_id: locationId,
      p_plan_duration_minutes: minutes,
    }).abortSignal(request.signal);
    if (error) throw error;
    return readSlots(data);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}
