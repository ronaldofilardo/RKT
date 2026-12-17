'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { fetchAuthMe, refreshAuthMe, type AuthMePayload } from '@/lib/auth-me-client';

const PUBLIC_AUTH_PATHS = ['/login', '/signup', '/forgot'];

interface AuthMeContextValue {
  me: AuthMePayload | null;
  loading: boolean;
  refresh: () => Promise<AuthMePayload | null>;
}

const AuthMeContext = createContext<AuthMeContextValue | null>(null);

export function AuthMeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPublicAuthPath = PUBLIC_AUTH_PATHS.some((p) => pathname === p || pathname?.startsWith(`${p}/`));
  const [me, setMe] = useState<AuthMePayload | null>(null);
  const [loading, setLoading] = useState(!isPublicAuthPath);
  const fetchedRef = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await refreshAuthMe();
    fetchedRef.current = true;
    setMe(data);
    setLoading(false);
    return data;
  }, []);

  useEffect(() => {
    if (isPublicAuthPath) {
      fetchedRef.current = false;
      setLoading(false);
      return;
    }
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    let active = true;
    setLoading(true);
    fetchAuthMe().then((data) => {
      if (active) {
        setMe(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [isPublicAuthPath]);

  return (
    <AuthMeContext.Provider value={{ me, loading, refresh }}>
      {children}
    </AuthMeContext.Provider>
  );
}

export function useAuthMe() {
  const context = useContext(AuthMeContext);
  if (!context) throw new Error('useAuthMe must be used within AuthMeProvider');
  return context;
}
