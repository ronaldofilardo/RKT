'use client';

interface DependentConsentRowsProps {
  playerId: string;
  isBroadcasting: boolean;
  isStats: boolean;
  isMutatingBroad: boolean;
  isMutatingStats: boolean;
  onRequestRevokeBroadcast: () => void;
  onToggle: (playerId: string, purpose: 'BROADCAST' | 'STATS', current: boolean) => void;
}

function ExternalIcon() {
  return (
    <svg className="w-3 h-3 shrink-0 opacity-70" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 3.5H3.75A1.25 1.25 0 0 0 2.5 4.75v7.5A1.25 1.25 0 0 0 3.75 13.5h7.5a1.25 1.25 0 0 0 1.25-1.25V9.5M9.5 2.5h4v4M13.5 2.5 7 9" />
    </svg>
  );
}

export function DependentConsentRows({
  playerId, isBroadcasting, isStats, isMutatingBroad, isMutatingStats,
  onRequestRevokeBroadcast, onToggle,
}: DependentConsentRowsProps) {
  const linkCls = 'inline-flex items-center gap-1 text-xs font-medium text-telemetry-text-primary hover:text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60 rounded';
  const toggleCls = (active: boolean) =>
    `shrink-0 self-start sm:self-center whitespace-nowrap min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60 ${
      active
        ? 'bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/40 hover:bg-telemetry-volt/25'
        : 'bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/20 hover:text-telemetry-text-primary'
    }`;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-telemetry-text-muted">Autorizações de uso (Termo v2.0)</h3>
        <a href="/termos/responsavel" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-telemetry-blue-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60 rounded whitespace-nowrap">
          <span>Ver termo completo</span>
          <ExternalIcon />
        </a>
      </div>

      <ul className="divide-y divide-telemetry-border/10 border-t border-telemetry-border/15">
        <li className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <a href="/termos/responsavel#autorizacao-1-dados" target="_blank" rel="noopener noreferrer" className={linkCls}>
              <span>Dados Esportivos e Equipe da Academia</span>
              <ExternalIcon />
            </a>
            <p className="text-xs text-telemetry-text-muted mt-0.5">Permite registro de partidas pelo gestor e treinador anotador.</p>
          </div>
          <span className="shrink-0 self-start sm:self-center whitespace-nowrap text-xs font-medium text-telemetry-volt bg-telemetry-volt/15 px-2.5 py-1 rounded-md">
            Ativo (Obrigatório)
          </span>
        </li>

        <li className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <a href="/termos/responsavel#autorizacao-2-transmissao" target="_blank" rel="noopener noreferrer" className={linkCls}>
              <span>Transmissão e Compartilhamento</span>
              <ExternalIcon />
            </a>
            <p className="text-xs text-telemetry-text-muted mt-0.5">Partidas transmitidas com nome anonimizado (ex.: Atleta #8F2A7B).</p>
          </div>
          <button
            type="button" disabled={isMutatingBroad}
            onClick={() => (isBroadcasting ? onRequestRevokeBroadcast() : onToggle(playerId, 'BROADCAST', false))}
            className={toggleCls(isBroadcasting)}
          >
            {isMutatingBroad ? 'Salvando...' : isBroadcasting ? 'Autorizado' : 'Desativado'}
          </button>
        </li>

        <li className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <a href="/termos/responsavel#autorizacao-3-pool" target="_blank" rel="noopener noreferrer" className={linkCls}>
              <span>Pool de Estatísticas Agregadas</span>
              <ExternalIcon />
            </a>
            <p className="text-xs text-telemetry-text-muted mt-0.5">Médias e comparativos anônimos com amostra mínima de 10 jogos/atletas.</p>
          </div>
          <button
            type="button" disabled={isMutatingStats}
            onClick={() => onToggle(playerId, 'STATS', isStats)}
            className={toggleCls(isStats)}
          >
            {isMutatingStats ? 'Salvando...' : isStats ? 'Autorizado' : 'Desativado'}
          </button>
        </li>
      </ul>
    </div>
  );
}
