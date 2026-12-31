'use client';

import { NavIcon } from '@/components/ui/nav-icons';

interface GuardianUpgradeBannerProps {
  upgrading: boolean;
  onUpgrade: () => void;
}

export function GuardianUpgradeBanner({ upgrading, onUpgrade }: GuardianUpgradeBannerProps) {
  return (
    <div data-tour="guardian-upgrade-banner" className="bg-telemetry-elevated border border-telemetry-blue/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2">
          <NavIcon itemKey="shield" className="h-4 w-4 shrink-0 text-telemetry-blue" />
          <span className="text-xs font-bold text-telemetry-blue">
            Acompanhamento e Planos do Responsável
          </span>
        </div>
        <p className="text-xs text-telemetry-text-muted leading-relaxed max-w-xl">
          A supervisão ECA, autorizações e histórico são gratuitos. Criar, anotar e acompanhar ao vivo contam com franquia de <strong>3 partidas de degustação</strong>; depois, faça upgrade para <strong>Responsável Pro</strong> ou <strong>Família</strong>.
        </p>
      </div>

      <button
        type="button"
        disabled={upgrading}
        onClick={onUpgrade}
        className="shrink-0 w-full sm:w-auto min-h-[44px] bg-telemetry-blue hover:bg-telemetry-blue/90 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
      >
        <NavIcon itemKey="bolt" className="h-3.5 w-3.5 shrink-0" />
        {upgrading ? 'Abrindo planos...' : 'Ver Planos (Pro / Família)'}
      </button>
    </div>
  );
}
