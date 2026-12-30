import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase, getUserSupabase } from '@/lib/supabase-server';
import { browserKey, sourceCode, optedOut, windowSeconds } from '@/lib/social';
import { cookieName } from '@/lib/social.server';

export async function POST(req: NextRequest) {
  const response = new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  if (
    process.env.SOCIAL_TRACKING !== 'true' ||
    req.headers.get('sec-fetch-site') !== 'same-origin' ||
    req.headers.get('content-type') !== 'application/json'
  )
    return response;
  const setBrowser = (value: string) =>
    response.cookies.set(cookieName, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: value ? windowSeconds : 0,
    });
  try {
    const body = await req.json();
    if (body.reset === true || optedOut(req.headers)) {
      setBrowser('');
      return response;
    }
    const code = sourceCode(body.code);
    const existing = browserKey(req.cookies.get(cookieName)?.value);
    if (!code && !existing) return response;
    const auth = req.headers.get('authorization');
    const customer = auth ? (await getUserSupabase(auth).auth.getUser()).data.user?.id : null;
    if ((auth && !customer) || (!code && !customer)) return response;
    const browser = existing ?? crypto.randomUUID();
    const { data, error } = await getAdminSupabase()
      .rpc('social_capture', {
        p_browser: browser,
        p_code: code,
        p_customer: customer,
      })
      .abortSignal(AbortSignal.timeout(4000));
    if (error) throw error;
    if (data === true) setBrowser(browser);
  } catch {
    console.warn('[social] Could not save website visit');
  }
  return response;
}
