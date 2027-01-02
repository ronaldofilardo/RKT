'use client';

import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { formatCpf } from '@/lib/validators/cpf.validator';
import { formatBirthDate, genderLabel, normalizeDominance } from '@/lib/athlete-labels.logic';
import { useGuardianDependentEdit } from './use-guardian-dependent-edit';
import { RequestUnlinkButton } from '@/components/account/request-unlink-button';
import { GuardianDependentAccessActions } from './guardian-dependent-access-actions';

interface GuardianDependentDataCardProps {
  dependent: DependentSummary;
  onUpdated?: () => void;
}

const formatDependentCpf = (d: DependentSummary): string =>
  d.cpf ? formatCpf(d.cpf) : d.cpfLast2 ? `***.***.***-${d.cpfLast2}` : '—';

const formatSportSummary = (d: DependentSummary): string => {
  const dom = normalizeDominance(d.dominance);
  const domLabel = dom === 'RIGHT' ? 'Destro' : dom === 'LEFT' ? 'Canhoto' : null;
  const bhLabel = d.backhand === 'ONE_HANDED' ? 'Backhand 1 mão' : d.backhand === 'TWO_HANDED' ? 'Backhand 2 mãos' : null;
  const gender = genderLabel(d.gender);
  const parts = [gender !== '-' ? gender : null, domLabel, bhLabel].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Não informado';
};

export function GuardianDependentDataCard({ dependent, onUpdated }: GuardianDependentDataCardProps) {
  const edit = useGuardianDependentEdit(dependent, onUpdated);
  const cpfLabel = formatDependentCpf(dependent);
  const birthDateLabel = formatBirthDate(dependent.birthDate) ?? '—';
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (edit.name.trim().length >= 2) void edit.submit(); };

  return (
    <article className="rounded-xl border border-telemetry-border/20 bg-telemetry-card p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-telemetry-text-primary">{dependent.name}</h3>
            {dependent.isAdultBeneficiary && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30">
                Beneficiário 18+ (Família)
              </span>
            )}
          </div>
          <p className="text-xs text-telemetry-text-muted">Parentesco: {dependent.relation} · Academia: {dependent.trainingCenterName}</p>
        </div>
        <GuardianDependentAccessActions dependent={dependent} onUpdated={onUpdated} />
      </div>

      {dependent.isAdultBeneficiary ? (
        <p className="text-xs text-telemetry-text-muted">
          Beneficiário maior de 18 anos gerencia os próprios dados pessoais (LGPD). CPF: <span className="text-telemetry-text-primary">{cpfLabel}</span> · Nascimento: <span className="text-telemetry-text-primary">{birthDateLabel}</span>.
        </p>
      ) : (
        <form method="post" onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`dep-name-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted mb-1">Nome</label>
              <input id={`dep-name-${dependent.playerId}`} type="text" value={edit.name} onChange={(e) => edit.setName(e.target.value)} disabled={edit.saving} minLength={2} maxLength={120} className="w-full min-h-[44px] rounded-lg border border-telemetry-border/20 bg-telemetry-elevated px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary focus-visible:border-telemetry-volt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue" />
            </div>
            <div>
              <label htmlFor={`dep-nick-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted mb-1">Apelido (nickname)</label>
              <input id={`dep-nick-${dependent.playerId}`} type="text" value={edit.nickname} onChange={(e) => edit.setNickname(e.target.value)} disabled={edit.saving} maxLength={30} placeholder="Ex: joao.silva" className="w-full min-h-[44px] rounded-lg border border-telemetry-border/20 bg-telemetry-elevated px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary placeholder-telemetry-text-muted/50 focus-visible:border-telemetry-volt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue" />
            </div>
            <div>
              <label htmlFor={`dep-cpf-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted mb-1">CPF (não editável)</label>
              <input id={`dep-cpf-${dependent.playerId}`} type="text" value={cpfLabel} disabled className="w-full min-h-[44px] rounded-lg border border-telemetry-border/15 bg-telemetry-elevated/60 px-3 py-2.5 text-base sm:text-sm text-telemetry-text-muted font-sans tabular-nums cursor-not-allowed" />
            </div>
            <div>
              <label htmlFor={`dep-birth-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted mb-1">Data de nascimento (não editável)</label>
              <input id={`dep-birth-${dependent.playerId}`} type="text" value={birthDateLabel} disabled className="w-full min-h-[44px] rounded-lg border border-telemetry-border/15 bg-telemetry-elevated/60 px-3 py-2.5 text-base sm:text-sm text-telemetry-text-muted font-sans tabular-nums cursor-not-allowed" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-telemetry-text-muted">Perfil esportivo: <span className="text-telemetry-text-primary">{formatSportSummary(dependent)}</span></p>
            {dependent.trainingCenterId && (
              <RequestUnlinkButton ctId={dependent.trainingCenterId} targetType="ATHLETE" playerId={dependent.playerId} label="Solicitar desvinculação" onRequested={onUpdated} />
            )}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={edit.saving || !edit.hasChanges || edit.name.trim().length < 2} className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px] rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/80 px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50">
              {edit.saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      )}
      {edit.message && <p role="status" className="text-sm text-telemetry-volt">{edit.message}</p>}
      {edit.error && <p role="alert" className="text-sm text-telemetry-alert">{edit.error}</p>}
    </article>
  );
}
