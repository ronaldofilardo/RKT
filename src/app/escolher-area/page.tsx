'use client';

import Link from 'next/link';
import { BrandLogo } from '@/components/ui/brand-logo';
import { NavIcon } from '@/components/ui/nav-icons';
import { useAreaSelection } from './use-area-selection';

export default function EscolherAreaPage() {
  const { areas, loading, error, switching, selectArea, retry } = useAreaSelection();

  if (loading) {
    return (
      <main className="min-h-dvh bg-telemetry-base flex items-center justify-center p-4">
        <div className="text-telemetry-text-muted text-sm font-medium animate-pulse">Carregando seus perfis...</div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-telemetry-base text-telemetry-text-primary flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <BrandLogo size="md" priority />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Como você quer entrar?</h1>
          <p className="text-sm text-telemetry-text-muted">
            Você tem mais de um perfil ativo. Escolha com qual quer continuar:
          </p>
        </div>

        {error || areas.length === 0 ? (
          <div className="rounded-xl border border-telemetry-border/20 bg-telemetry-card p-6 text-center space-y-4">
            <p className="text-sm text-telemetry-text-muted">
              {error ?? 'Nenhum perfil ativo encontrado para esta conta.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={retry}
                className="px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-sm font-semibold cursor-pointer"
              >
                Tentar novamente
              </button>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg border border-telemetry-border/30 bg-telemetry-elevated hover:border-telemetry-blue/50 text-telemetry-text-primary text-sm font-semibold"
              >
                Voltar ao login
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {areas.map((opt) => {
              const key = `${opt.code}:${opt.ctId ?? 'default'}`;
              const isCurrentSwitching = switching === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={switching !== null}
                  onClick={() => selectArea(opt.code, opt.ctId, opt.home)}
                  className="w-full min-h-[56px] text-left p-4 rounded-xl border border-telemetry-border/20 bg-telemetry-card hover:border-telemetry-blue/50 hover:bg-telemetry-elevated transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-base text-telemetry-text-primary">{opt.label}</div>
                    <div className="text-xs text-telemetry-text-muted mt-0.5">{opt.prefix}</div>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0 text-telemetry-blue font-bold text-sm whitespace-nowrap">
                    <span>{isCurrentSwitching ? 'Entrando...' : 'Entrar'}</span>
                    {!isCurrentSwitching && <NavIcon itemKey="arrow-right" className="h-4 w-4 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
