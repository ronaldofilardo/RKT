'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import { DependentAcceptedLinks } from './dependent-accepted-links';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

interface DependentCardProps {
  dependent: DependentSummary;
  mutatingId: string | null;
  onToggle: (playerId: string, purpose: 'BROADCAST' | 'STATS', current: boolean) => void;
  canOperate?: boolean;
}

export function DependentCard({ dependent, mutatingId, onToggle, canOperate = false }: DependentCardProps) {
  const [confirmRevokeBroadcast, setConfirmRevokeBroadcast] = useState(false);
  const { BROADCAST: isBroadcasting, STATS: isStats } = dependent.consents;
  const isMutatingBroad = mutatingId === `${dependent.playerId}-BROADCAST`;
  const isMutatingStats = mutatingId === `${dependent.playerId}-STATS`;

  return (
    <div className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl p-5 sm:p-6 space-y-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-telemetry-border/20 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-telemetry-text-primary">{dependent.name}</h2>
            {dependent.nickname && <span className="text-xs text-telemetry-text-muted">({dependent.nickname})</span>}
            <span className="text-[10px] uppercase font-semibold bg-telemetry-blue/10 text-telemetry-blue px-2 py-0.5 rounded">
              {dependent.isAdultBeneficiary ? 'Beneficiário 18+ (Família)' : 'Menor'}
            </span>
            {!dependent.isAdultBeneficiary && (
              <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${canOperate ? 'bg-telemetry-volt/15 text-telemetry-volt' : 'bg-telemetry-alert/15 text-telemetry-alert'}`}>
                {canOperate ? 'Espectador & Anotador' : 'Acompanhamento Básico'}
              </span>
            )}
          </div>
          <p className="text-xs text-telemetry-text-muted mt-1">
            Academia: <strong className="text-telemetry-text-primary">{dependent.trainingCenterName}</strong> · Grau: <strong>{dependent.relation}</strong>
          </p>
        </div>
        <Link href="/historico" className="inline-flex items-center gap-1.5 text-xs font-semibold bg-telemetry-elevated hover:bg-telemetry-border/15 text-telemetry-text-primary px-3 py-2 rounded-lg border border-telemetry-border/20 transition-colors">
          Ver Partidas
        </Link>
      </div>

      {dependent.daysUntilMajority != null && (
        <div className="rounded-xl border border-telemetry-alert/30 bg-telemetry-alert/10 px-3 py-2 text-xs text-telemetry-alert-light">
          Aviso de maioridade (B.3 cl. 7.2): {dependent.name} completará 18 anos em {dependent.daysUntilMajority} dia(s), quando o acesso do responsável será encerrado.
        </div>
      )}

      {dependent.isAdultBeneficiary ? (
        <div className="rounded-xl border border-telemetry-blue/25 bg-telemetry-blue/10 p-3.5 text-xs text-telemetry-text-secondary">
          Beneficiário maior de 18 anos vinculado à cota do Plano Família. Não há tutela parental ECA — o atleta gerencia sua própria conta e privacidade (LGPD).
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-telemetry-text-muted">Autorizações de Uso (Termo v2.0)</h3>
            <a href="/termos/responsavel" target="_blank" rel="noopener noreferrer" className="text-[11px] text-telemetry-blue hover:underline">Ver termo completo ↗</a>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-telemetry-elevated/20 border border-telemetry-border/20">
            <div>
              <a href="/termos/responsavel#autorizacao-1-dados" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-telemetry-text-primary hover:underline">Dados Esportivos e Equipe da Academia ↗</a>
              <p className="text-[11px] text-telemetry-text-muted">Permite registro de partidas pelo gestor e treinador anotador.</p>
            </div>
            <span className="text-[11px] font-semibold text-telemetry-volt bg-telemetry-volt/15 px-2.5 py-1 rounded-md">Ativo (Obrigatório)</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-telemetry-elevated/20 border border-telemetry-border/20">
            <div>
              <a href="/termos/responsavel#autorizacao-2-transmissao" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-telemetry-text-primary hover:underline">Transmissão e Compartilhamento ↗</a>
              <p className="text-[11px] text-telemetry-text-muted">Partidas transmitidas com nome anonimizado (ex.: Atleta #8F2A7B).</p>
            </div>
            <button type="button" disabled={isMutatingBroad} onClick={() => (isBroadcasting ? setConfirmRevokeBroadcast(true) : onToggle(dependent.playerId, 'BROADCAST', false))} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${isBroadcasting ? 'bg-telemetry-volt/20 text-telemetry-volt border border-telemetry-volt/40 hover:bg-telemetry-volt/30' : 'bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/20 hover:text-telemetry-text-primary'}`}>
              {isMutatingBroad ? 'Salvando...' : isBroadcasting ? 'Autorizado' : 'Desativado'}
            </button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-telemetry-elevated/20 border border-telemetry-border/20">
            <div>
              <a href="/termos/responsavel#autorizacao-3-pool" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-telemetry-text-primary hover:underline">Pool de Estatísticas Agregadas ↗</a>
              <p className="text-[11px] text-telemetry-text-muted">Médias e comparativos anônimos com amostra mínima de 10 jogos/atletas.</p>
            </div>
            <button type="button" disabled={isMutatingStats} onClick={() => onToggle(dependent.playerId, 'STATS', isStats)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${isStats ? 'bg-telemetry-volt/20 text-telemetry-volt border border-telemetry-volt/40 hover:bg-telemetry-volt/30' : 'bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/20 hover:text-telemetry-text-primary'}`}>
              {isMutatingStats ? 'Salvando...' : isStats ? 'Autorizado' : 'Desativado'}
            </button>
          </div>
          <DependentAcceptedLinks links={dependent.acceptedLinks} />
        </div>
      )}

      <ConfirmAlertDialog
        open={confirmRevokeBroadcast} title="Revogar autorização de transmissão?" variant="danger" confirmLabel="Confirmar revogação" loading={isMutatingBroad}
        description="A revogação tem efeito imediato para partidas futuras, mas não retroage a registros, anotações ou transmissões já realizadas em partidas finalizadas anteriormente (B.3 cl. 5.3)."
        onCancel={() => setConfirmRevokeBroadcast(false)} onConfirm={() => { setConfirmRevokeBroadcast(false); onToggle(dependent.playerId, 'BROADCAST', true); }}
      />
    </div>
  );
}
