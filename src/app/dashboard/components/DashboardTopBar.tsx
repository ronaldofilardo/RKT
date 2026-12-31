'use client';

import { useRouter } from "next/navigation";
import { logger } from "@/lib/logger";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { resolveUserEffectiveArea, isAreaExcludedFromBack, resolveHomeHref } from "./dashboard-topbar.logic";

interface DashboardTopBarProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  user: { name: string; role: string } | null;
  title?: string;
  onNewMatch?: () => void;
  onLogout?: () => void;
  showMenuButton?: boolean;
  showLogout?: boolean;
  onBack?: () => void;
  showBackButton?: boolean;
  maxWidthClass?: string;
}

export function DashboardTopBar({
  menuOpen, setMenuOpen, user, title, onLogout, showMenuButton = true,
  showLogout = true, onBack, showBackButton, maxWidthClass = 'max-w-4xl',
}: DashboardTopBarProps) {
  const router = useRouter();
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : '';
  const effectiveArea = resolveUserEffectiveArea(user?.role);
  const homeHref = resolveHomeHref(effectiveArea);
  const isExcluded = isAreaExcludedFromBack(effectiveArea);
  const shouldShowBack = !isExcluded && (showBackButton ?? Boolean(title && title !== 'Início'));

  const handleBack = () => { if (onBack) onBack(); else router.push(homeHref as any); };

  return (
    <header className="bg-telemetry-card border-b border-telemetry-border/10 sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <BrandLogo size="sm" href={homeHref} />
          {shouldShowBack && (
            <button
              type="button" data-testid="header-back-button" onClick={handleBack}
              aria-label="Voltar para o início" title="Voltar para o início"
              className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-1 sm:px-2 sm:py-1 rounded-lg text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
            >
              <svg className="w-5 h-5 text-telemetry-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline text-xs font-medium">Início</span>
            </button>
          )}
          <h1 className="text-lg font-bold text-telemetry-text-primary tracking-wide truncate">{title ?? 'Início'}</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />
          {firstName && (
            <span className="inline text-xs sm:text-sm text-telemetry-text-muted font-medium truncate max-w-[96px] sm:max-w-[160px]">
              {firstName}
            </span>
          )}
          {user?.role === "ADMIN" && <span className="text-xs px-2 py-0.5 rounded bg-telemetry-alert text-telemetry-base font-bold">Admin</span>}
          {showLogout && onLogout && (
            <button type="button" onClick={onLogout} aria-label="Sair"
              className={`${showMenuButton ? 'hidden sm:inline-block ' : ''}text-sm text-telemetry-error hover:opacity-80 font-semibold transition-opacity cursor-pointer`}>
              Sair
            </button>
          )}
          {showMenuButton && (
            <button
              type="button" data-testid="hamburger-menu-button"
              onClick={() => { const next = !menuOpen; logger.debug("[DashboardPage] hamburger click menuOpen=", next); setMenuOpen(next); }}
              aria-label="Abrir menu" aria-expanded={menuOpen}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6 text-telemetry-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
