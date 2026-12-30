'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { sourceCode } from '@/lib/social';

export default function SocialVisit() {
  const { user, loading } = useAuth();
  const source = sourceCode(useSearchParams().get('src'));
  const last = useRef<{ user?: string; source: string | null } | null>(null);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (loading) return;
    const previous = last.current;
    const id = user?.id;
    const code = previous?.source === source ? null : source;
    const reset = !!previous?.user && previous.user !== id;
    last.current = { user: id, source };
    if (!reset && !code && (!id || id === previous?.user)) return;
    const send = (body: object, token?: string) =>
      fetch('/api/social', {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify(body),
      });
    queue.current = queue.current
      .then(async () => {
        if (reset) await send({ reset: true });
        if (!code && !id) return;
        const session = (await supabase.auth.getSession()).data.session;
        if (session?.user.id !== id) return;
        await send({ code }, session?.access_token);
      })
      .catch(() => {});
  }, [loading, user?.id, source]);
  return null;
}
