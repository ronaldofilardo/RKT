'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchAuthMe, refreshAuthMe, type AuthMePayload } from '@/lib/auth-me-client';

interface AuthMeContextValue {
  me: AuthMePayload | null;
  loading: boolean;
  refresh: () => Promise<AuthMePayload | null>;
}

const AuthMeContext = createContext<AuthMeContextValue | null>(null);

export function AuthMeProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<AuthMePayload | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await refreshAuthMe();
    setMe(data);
    setLoading(false);
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    fetchAuthMe().then((data) => {
      if (active) {
        setMe(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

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
