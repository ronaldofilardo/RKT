'use client';

import { useState } from 'react';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import { DependentAcceptedLinks } from './dependent-accepted-links';
import { DependentConsentRows } from './dependent-consent-rows';
import { DependentLinkRequestInline } from './dependent-link-request-inline';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

interface DependentCardProps {
  dependent: DependentSummary;
  mutatingId: string | null;
  onToggle: (playerId: string, purpose: 'BROADCAST' | 'STATS', current: boolean) => void;
  onViewMatches?: (playerId: string) => void;
  canOperate?: boolean;
}

export function DependentCard({ dependent, mutatingId, onToggle, onViewMatches, canOperate = false }: DependentCardProps) {
  const [confirmRevokeBroadcast, setConfirmRevokeBroadcast] = useState(false);
  const { BROADCAST: isBroadcasting, STATS: isStats } = dependent.consents;
  const isMutatingBroad = mutatingId === `${dependent.playerId}-BROADCAST`;
  const isMutatingStats = mutatingId === `${dependent.playerId}-STATS`;

  return (
    <article className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-semibold text-telemetry-text-primary">{dependent.name}</h2>
            {dependent.nickname && <span className="text-xs text-telemetry-text-muted">({dependent.nickname})</span>}
            <span className="text-xs font-medium bg-telemetry-blue/10 text-telemetry-blue-light px-2 py-0.5 rounded-md">
              {dependent.isAdultBeneficiary ? 'Beneficiário 18+ (Família)' : 'Menor'}
            </span>
            {!dependent.isAdultBeneficiary && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${canOperate ? 'bg-telemetry-volt/15 text-telemetry-volt' : 'bg-telemetry-alert/15 text-telemetry-alert'}`}>
                {canOperate ? 'Espectador e anotador' : 'Acompanhamento básico'}
              </span>
            )}
          </div>
          <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-telemetry-text-muted">
            <div className="flex items-center gap-1.5">
              <dt>Academia:</dt>
              <dd className="font-medium text-telemetry-text-primary">{dependent.trainingCenterName}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt>Grau:</dt>
              <dd className="font-medium text-telemetry-text-primary">{dependent.relation}</dd>
            </div>
          </dl>
        </div>
        {onViewMatches && (
          <button
            type="button"
            onClick={() => onViewMatches(dependent.playerId)}
            className="shrink-0 self-start inline-flex items-center justify-center min-h-[44px] sm:min-h-[36px] text-xs font-medium bg-telemetry-elevated hover:bg-telemetry-border/15 text-telemetry-text-primary px-3 py-2 rounded-lg border border-telemetry-border/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
          >
            Ver Partidas
          </button>
        )}
      </div>

      {dependent.daysUntilMajority != null && (
        <div className="rounded-xl border border-telemetry-alert/30 bg-telemetry-alert/10 px-3.5 py-2.5 text-xs text-telemetry-alert-light">
          Aviso de maioridade (B.3 cl. 7.2): {dependent.name} completará 18 anos em {dependent.daysUntilMajority} dia(s), quando o acesso do responsável será encerrado.
        </div>
      )}

      {dependent.isAdultBeneficiary ? (
        <div className="border-t border-telemetry-border/15 pt-4 text-xs text-telemetry-text-secondary">
          Beneficiário maior de 18 anos vinculado à cota do Plano Família. Não há tutela parental ECA — o atleta gerencia sua própria conta e privacidade (LGPD).
        </div>
      ) : (
        <div className="space-y-4">
          <DependentConsentRows
            playerId={dependent.playerId} isBroadcasting={isBroadcasting} isStats={isStats}
            isMutatingBroad={isMutatingBroad} isMutatingStats={isMutatingStats}
            onRequestRevokeBroadcast={() => setConfirmRevokeBroadcast(true)} onToggle={onToggle}
          />
          <DependentAcceptedLinks links={dependent.acceptedLinks} />
          <DependentLinkRequestInline dependent={dependent} />
        </div>
      )}

      <ConfirmAlertDialog
        open={confirmRevokeBroadcast} title="Revogar autorização de transmissão?" variant="danger" confirmLabel="Confirmar revogação" loading={isMutatingBroad}
        description="A revogação tem efeito imediato para partidas futuras, mas não retroage a registros, anotações ou transmissões já realizadas em partidas finalizadas anteriormente (B.3 cl. 5.3)."
        onCancel={() => setConfirmRevokeBroadcast(false)} onConfirm={() => { setConfirmRevokeBroadcast(false); onToggle(dependent.playerId, 'BROADCAST', true); }}
      />
    </article>
  );
}
