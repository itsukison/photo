import { after, type NextRequest } from 'next/server';
import { getAdminSupabase } from './supabase-server';
import { browserKey, optedOut } from './social';

export const cookieName = process.env.NODE_ENV === 'production' ? '__Host-studio-visit' : 'studio-visit';

// Called only after a Stripe session has been created. Never hold up the redirect.
export function recordCheckout(req: NextRequest, booking: string, customer: string) {
  if (process.env.SOCIAL_TRACKING !== 'true' || optedOut(req.headers)) return;
  const browser = browserKey(req.cookies.get(cookieName)?.value);
  after(async () => {
    try {
      const { error } = await getAdminSupabase()
        .rpc('social_checkout', {
          p_booking: booking,
          p_customer: customer,
          p_browser: browser,
        })
        .abortSignal(AbortSignal.timeout(5000));
      if (error) throw error;
    } catch {
      console.warn('[social] Could not save checkout attribution');
    }
  });
}
