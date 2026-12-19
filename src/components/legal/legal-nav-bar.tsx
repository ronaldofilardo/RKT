'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { homeForProfileString } from '@/core/access/home';
import { BrandLogo } from '@/components/ui/brand-logo';

export type LegalDocKey = 'termos' | 'responsavel' | 'privacidade';

export interface LegalNavBarProps {
  current: LegalDocKey;
  badge?: string;
}

const LEGAL_DOCS: ReadonlyArray<{ key: LegalDocKey; href: Route; label: string }> = [
  { key: 'termos', href: '/termos', label: 'Termos de Uso' },
  { key: 'responsavel', href: '/termos/responsavel', label: 'Termo do Responsável' },
  { key: 'privacidade', href: '/privacidade', label: 'Política de Privacidade' },
];

const BTN_CLS =
  'inline-flex items-center gap-1.5 rounded-lg border border-telemetry-border/30 bg-telemetry-surface/50 px-3 py-1.5 text-sm font-medium text-telemetry-text-primary hover:border-telemetry-blue/60 hover:text-telemetry-blue-light transition-colors whitespace-nowrap';

function useSystemHref(): string | null {
  const [systemHref, setSystemHref] = useState<string | null>(null);
  useEffect(() => {
    const area = sessionStorage.getItem('active_area');
    setSystemHref(area ? homeForProfileString(area) : null);
  }, []);
  return systemHref;
}

/** Botão reutilizável para voltar à tela anterior (ou fallback seguro). */
export function LegalBackButton() {
  const router = useRouter();
  const systemHref = useSystemHref();
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push((systemHref ?? '/login') as Route);
  };
  return (
    <button type="button" onClick={handleBack} className={BTN_CLS}>
      ← Voltar
    </button>
  );
}

/** Cabeçalho e abas de navegação cruzada entre documentos legais. */
export function LegalNavBar({ current, badge }: LegalNavBarProps) {
  const systemHref = useSystemHref();
  return (
    <header className="mb-6 space-y-4 border-b border-telemetry-border/20 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BrandLogo size="md" priority />
        <div className="flex flex-wrap items-center gap-2">
          {badge && (
            <span className="rounded bg-telemetry-blue/10 px-2.5 py-1 text-xs font-semibold uppercase text-telemetry-blue">
              {badge}
            </span>
          )}
          {systemHref && (
            <Link href={systemHref as Route} className={BTN_CLS}>
              Ir para o sistema
            </Link>
          )}
          <LegalBackButton />
        </div>
      </div>

      <nav aria-label="Documentos legais" className="flex flex-wrap gap-2">
        {LEGAL_DOCS.map((doc) => {
          const active = doc.key === current;
          const cls = active
            ? 'rounded-lg border border-telemetry-blue/60 bg-telemetry-blue/10 px-3 py-1.5 text-xs font-semibold text-telemetry-blue-light'
            : 'rounded-lg border border-telemetry-border/20 px-3 py-1.5 text-xs font-medium text-telemetry-text-muted hover:border-telemetry-blue/40 hover:text-telemetry-text-primary transition-colors';
          return (
            <Link key={doc.key} href={doc.href} aria-current={active ? 'page' : undefined} className={cls}>
              {doc.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
