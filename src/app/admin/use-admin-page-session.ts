'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ensureSessionHydrated, performLogout, redirectToLogin } from '@/lib/auth-client';

export function useAdminPageSession(onReady: () => void) {
  const router = useRouter();
  const [, setUser] = useState<{ role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const isOk = await ensureSessionHydrated(router);
      if (!isOk || !active) return;
      const userRole = sessionStorage.getItem('user_role');
      if (!userRole) { router.push('/login'); return; }
      if (userRole !== 'ADMIN') { router.push('/dashboard'); return; }
      setUser({ role: userRole });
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
