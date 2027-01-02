'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { performLogout } from '@/lib/auth-client';
import { fetchAuthMe } from '@/lib/auth-me-client';
import type { SessionContextOption } from '@/lib/auth-client-login';
import { BrandLogo } from '@/components/ui/brand-logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ContextSwitcher } from '@/components/ui/context-switcher';

export function GuardianTopBar() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [contextState, setContextState] = useState<{
    activeContextId?: string | null;
    availableContexts: SessionContextOption[];
    userName: string;
  }>({ activeContextId: null, availableContexts: [], userName: '' });

  useEffect(() => {
    let cancelled = false;
    fetchAuthMe()
      .then((me) => {
        if (cancelled || !me) return;
        setContextState({
          activeContextId: me.activeContextId,
          availableContexts: me.availableContexts ?? [],
          userName: me.user?.name ?? '',
        });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const firstName = contextState.userName.trim().split(/\s+/)[0] || '';

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await performLogout();
    } catch {
      // Ignora erro eventual de rede no logout
    }
    if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
      window.location.replace('/login?exit=1');
    } else {
      router.replace('/login');
    }
  };

  return (
    <header className="bg-telemetry-card border-b border-telemetry-border/15 sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <BrandLogo size="sm" href="/responsavel" />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-medium text-telemetry-text-secondary truncate leading-tight">
              Painel do Responsável
            </h1>
            {firstName && (
              <p className="text-xs text-telemetry-text-muted font-medium truncate leading-tight">
                {firstName}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {contextState.availableContexts.length > 1 && (
            <ContextSwitcher
              activeContextId={contextState.activeContextId}
              availableContexts={contextState.availableContexts}
            />
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            aria-label="Sair da conta"
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs sm:text-sm text-telemetry-error hover:opacity-80 font-semibold transition-opacity cursor-pointer px-3 py-2 rounded-md disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-error/60"
          >
            {loggingOut ? 'Saindo...' : 'Sair'}
          </button>
        </div>
      </div>
    </header>
  );
}
