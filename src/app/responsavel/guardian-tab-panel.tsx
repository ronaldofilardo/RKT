'use client';

import dynamic from 'next/dynamic';
import type { GuardianTab } from './guardian-tabs-nav';
import { GuardianTabAutorizacoes } from './guardian-tab-autorizacoes';
import { GuardianTabFinanceiro } from './guardian-tab-financeiro';
import { DependentSelector } from './dependent-selector';
import { ResponsavelNoDependentsCard } from './responsavel-empty-states';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import type { GuardianDependentMatchItem } from '@/app/api/guardians/me/matches/matches-read.logic';

const GuardianTabPartidas = dynamic(() => import('./guardian-tab-partidas').then((m) => m.GuardianTabPartidas));
const GuardianTabAvisos = dynamic(() => import('./guardian-tab-avisos').then((m) => m.GuardianTabAvisos));
const GuardianTabAcessos = dynamic(() => import('./guardian-tab-acessos').then((m) => m.GuardianTabAcessos));
const GuardianTabDadosPessoais = dynamic(() => import('./guardian-tab-dados-pessoais').then((m) => m.GuardianTabDadosPessoais));
const GuardianTabAjuda = dynamic(() => import('./guardian-tab-ajuda').then((m) => m.GuardianTabAjuda));

interface GuardianTabPanelProps {
  tab: GuardianTab;
  dependents: DependentSummary[];
  activePlayerId?: string;
  onSelectPlayer: (id: string) => void;
  canOperate: boolean;
  canCreateMatch: boolean;
  hasActivePaidPlan: boolean;
  mutatingId: string | null;
  matches: GuardianDependentMatchItem[];
  matchesLoading: boolean;
  onOpenPlans: () => void;
  onToggleConsent: (playerId: string, scope: 'BROADCAST' | 'STATS', current: boolean) => void;
  onViewMatches?: (playerId: string) => void;
  onRefetch: () => void;
}

export function GuardianTabPanel(p: GuardianTabPanelProps) {
  if (p.tab === 'ajuda') return <GuardianTabAjuda />;
  if (p.tab === 'financeiro') return <GuardianTabFinanceiro onOpenPlans={p.onOpenPlans} />;
  if (p.tab === 'meus-dados') return <GuardianTabDadosPessoais dependents={p.dependents} onDependentUpdated={p.onRefetch} />;
  if (p.dependents.length === 0) return <ResponsavelNoDependentsCard />;
  const activeDependent = p.dependents.find((d) => d.playerId === p.activePlayerId);
  const isAdultBeneficiary = Boolean(activeDependent?.isAdultBeneficiary);

  return (
    <>
      {p.tab === 'autorizacoes' && (
        <GuardianTabAutorizacoes
          dependents={p.dependents} canOperate={p.canOperate} showUpgradeBanner={!p.hasActivePaidPlan}
          upgrading={false} mutatingId={p.mutatingId} onUpgrade={p.onOpenPlans} onToggleConsent={p.onToggleConsent}
          onViewMatches={p.onViewMatches}
        />
      )}
      {p.tab === 'partidas' && <GuardianTabPartidas matches={p.matches} loading={p.matchesLoading} canCreateMatch={p.canCreateMatch} />}
      {(p.tab === 'avisos' || p.tab === 'acessos') && (
        <DependentSelector dependents={p.dependents} selectedPlayerId={p.activePlayerId ?? ''} onChange={p.onSelectPlayer} />
      )}
      {p.tab === 'avisos' && <GuardianTabAvisos playerId={p.activePlayerId} isAdultBeneficiary={isAdultBeneficiary} onClubLinked={p.onRefetch} />}
      {p.tab === 'acessos' && <GuardianTabAcessos playerId={p.activePlayerId} isAdultBeneficiary={isAdultBeneficiary} />}
    </>
  );
}
