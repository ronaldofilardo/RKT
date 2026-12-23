'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ensureSessionHydrated, performLogout, redirectToLogin } from '@/lib/auth-client';
import { homeForArea, type AreaCode } from '@/core/access/areas';
import { homeForProfileString } from '@/core/access/home';

export function useAdminPageSession(onReady: () => void) {
  const router = useRouter();
  const [, setUser] = useState<{ role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const isOk = await ensureSessionHydrated(router);
      if (!active) return;
      if (!isOk) { setLoading(false); return; }
      const userRole = sessionStorage.getItem('user_role');
      const activeArea = sessionStorage.getItem('active_area');
      if (!userRole && !activeArea) { router.push('/login'); return; }
      if (userRole !== 'ADMIN' && activeArea !== 'ADMIN') {
        const target = activeArea ? homeForArea(activeArea as AreaCode) : homeForProfileString(userRole);
        router.push(target as any);
        return;
      }
      setUser({ role: 'ADMIN' });
      setLoading(false);
      onReady();
    })();
    return () => { active = false; };
  }, [router, onReady]);

  const endSession = () => setLogoutConfirmOpen(true);

  const confirmLogout = async () => {
    setLogoutConfirmOpen(false);
    await performLogout();
    redirectToLogin();
  };

  return { router, loading, logoutConfirmOpen, setLogoutConfirmOpen, endSession, confirmLogout };
}
