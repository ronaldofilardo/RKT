'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { fetchAuthMe, refreshAuthMe, subscribeAuthMe, type AuthMePayload } from '@/lib/auth-me-client';
import { isPublicClientPath, redirectIfAuthMeUnauthorized } from './auth-me-public-paths.logic';

const VISIBILITY_REVALIDATE_MS = 20_000;

interface AuthMeContextValue {
  me: AuthMePayload | null;
  loading: boolean;
  refresh: () => Promise<AuthMePayload | null>;
}

const AuthMeContext = createContext<AuthMeContextValue | null>(null);

export function AuthMeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPublicPath = isPublicClientPath(pathname);
  const [me, setMe] = useState<AuthMePayload | null>(null);
  const [loading, setLoading] = useState(!isPublicPath);
  const fetchedRef = useRef(false);
  const lastCheckAtRef = useRef(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await refreshAuthMe();
    fetchedRef.current = true;
    lastCheckAtRef.current = Date.now();
    setMe(data);
    setLoading(false);
    if (!data && !isPublicPath) redirectIfAuthMeUnauthorized();
    return data;
  }, [isPublicPath]);

  useEffect(() => subscribeAuthMe((data) => {
    if (data) lastCheckAtRef.current = Date.now();
    setMe(data);
  }), []);

  useEffect(() => {
    if (isPublicPath) {
      fetchedRef.current = false;
      setMe(null);
      setLoading(false);
      return;
    }
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    let active = true;
    setLoading(true);
    fetchAuthMe().then((data) => {
      if (!active) return;
      lastCheckAtRef.current = Date.now();
      setMe(data);
      setLoading(false);
      if (!data) redirectIfAuthMeUnauthorized();
    });
    return () => { active = false; };
  }, [isPublicPath]);

  useEffect(() => {
    if (isPublicPath || typeof document === 'undefined') return;
    let active = true;
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastCheckAtRef.current < VISIBILITY_REVALIDATE_MS) return;
      lastCheckAtRef.current = Date.now();
      void refreshAuthMe().then((data) => {
        if (!active) return;
        if (data) setMe(data);
        else redirectIfAuthMeUnauthorized();
      });
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isPublicPath]);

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
