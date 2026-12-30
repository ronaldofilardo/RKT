'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/logger';
import { performLogout } from '@/lib/auth-client';
import { fetchAuthMe, refreshAuthMe, type AuthMePayload } from '@/lib/auth-me-client';

export function useDashboardChromeSession(
  initialMe?: AuthMePayload | null,
  onLogout?: () => void,
  onContextSwitched?: () => void,
) {
  const router = useRouter();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [meData, setMeData] = useState<AuthMePayload | null>(initialMe ?? null);

  const refreshMe = useCallback(() => {
    refreshAuthMe().then((data) => { if (data) setMeData(data); }).catch(() => { });
    onContextSwitched?.();
  }, [onContextSwitched]);

  useEffect(() => {
    if (initialMe) {
      setMeData(initialMe);
      return;
    }
    let cancelled = false;
    fetchAuthMe().then((data) => { if (!cancelled && data) setMeData(data); }).catch(() => { });
    return () => { cancelled = true; };
  }, [initialMe]);

  const internalEndSession = useCallback(() => { setLogoutConfirmOpen(true); }, []);
  const endSession = onLogout ?? internalEndSession;

  const confirmLogout = useCallback(async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await performLogout();
    } catch (err) {
      logger.error('[logout] Erro', err);
    } finally {
      setLoggingOut(false);
      setLogoutConfirmOpen(false);
    }
    if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
      window.location.replace('/login?exit=1');
    } else { router.replace('/login'); }
  }, [loggingOut, router]);

  return { meData, refreshMe, logoutConfirmOpen, setLogoutConfirmOpen, loggingOut, endSession, confirmLogout };
}
