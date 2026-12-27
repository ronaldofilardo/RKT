'use client';

import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { formatCpf } from '@/lib/validators/cpf.validator';
import { formatBirthDate, genderLabel, normalizeDominance } from '@/lib/athlete-labels.logic';
import { useGuardianDependentEdit } from './use-guardian-dependent-edit';
import { RequestUnlinkButton } from '@/components/account/request-unlink-button';

interface GuardianDependentDataCardProps {
  dependent: DependentSummary;
  onUpdated?: () => void;
}

const formatDependentCpf = (dependent: DependentSummary): string => {
  if (dependent.cpf) return formatCpf(dependent.cpf);
  if (dependent.cpfLast2) return `***.***.***-${dependent.cpfLast2}`;
  return '—';
};

const formatSportSummary = (dependent: DependentSummary): string => {
  const dominance = normalizeDominance(dependent.dominance);
  const dominanceLabel = dominance === 'RIGHT' ? 'Destro' : dominance === 'LEFT' ? 'Canhoto' : null;
  const backhandLabel = dependent.backhand === 'ONE_HANDED' ? 'Backhand 1 mão' : dependent.backhand === 'TWO_HANDED' ? 'Backhand 2 mãos' : null;
  const gender = genderLabel(dependent.gender);
  const parts = [gender !== '-' ? gender : null, dominanceLabel, backhandLabel].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Não informado';
};

export function GuardianDependentDataCard({ dependent, onUpdated }: GuardianDependentDataCardProps) {
  const edit = useGuardianDependentEdit(dependent, onUpdated);
  const cpfLabel = formatDependentCpf(dependent);
  const birthDateLabel = formatBirthDate(dependent.birthDate) ?? '—';
  const accountLabel = dependent.hasAccount
    ? dependent.email ? `Conta ativa (${dependent.email})` : 'Conta ativa'
    : 'Sem conta de acesso';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (edit.name.trim().length >= 2) void edit.submit();
  };

  return (
    <article className="rounded-xl border border-white/10 bg-telemetry-card p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-telemetry-text-primary">{dependent.name}</h3>
          <p className="text-xs text-telemetry-text-muted">
            Parentesco: {dependent.relation} · Academia: {dependent.trainingCenterName}
          </p>
        </div>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-telemetry-elevated text-telemetry-text-muted">
          {accountLabel}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`dep-name-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted uppercase tracking-wider mb-1">Nome</label>
            <input id={`dep-name-${dependent.playerId}`} type="text" value={edit.name} onChange={(e) => edit.setName(e.target.value)} disabled={edit.saving} minLength={2} maxLength={120} className="w-full rounded-lg border border-white/10 bg-telemetry-elevated px-3 py-1.5 text-sm text-telemetry-text-primary focus:border-telemetry-volt focus:outline-none" />
          </div>
          <div>
            <label htmlFor={`dep-nick-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted uppercase tracking-wider mb-1">Apelido (nickname)</label>
            <input id={`dep-nick-${dependent.playerId}`} type="text" value={edit.nickname} onChange={(e) => edit.setNickname(e.target.value)} disabled={edit.saving} maxLength={30} placeholder="Ex: joao.silva" className="w-full rounded-lg border border-white/10 bg-telemetry-elevated px-3 py-1.5 text-sm text-telemetry-text-primary placeholder-telemetry-text-muted/50 focus:border-telemetry-volt focus:outline-none" />
          </div>
          <div>
            <label htmlFor={`dep-cpf-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted uppercase tracking-wider mb-1">CPF (não editável)</label>
            <input id={`dep-cpf-${dependent.playerId}`} type="text" value={cpfLabel} disabled className="w-full rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-sm text-telemetry-text-muted font-sans tabular-nums cursor-not-allowed" />
          </div>
          <div>
            <label htmlFor={`dep-birth-${dependent.playerId}`} className="block text-xs font-medium text-telemetry-text-muted uppercase tracking-wider mb-1">Data de nascimento (não editável)</label>
            <input id={`dep-birth-${dependent.playerId}`} type="text" value={birthDateLabel} disabled className="w-full rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-sm text-telemetry-text-muted font-sans tabular-nums cursor-not-allowed" />
          </div>
        </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-telemetry-text-muted">
          Perfil esportivo: <span className="text-telemetry-text-primary">{formatSportSummary(dependent)}</span>
        </p>
        {dependent.trainingCenterId && (
          <RequestUnlinkButton ctId={dependent.trainingCenterId} targetType="ATHLETE" playerId={dependent.playerId} label="Solicitar desvinculação" onRequested={onUpdated} />
        )}
      </div>

        <div className="flex justify-end">
          <button type="submit" disabled={edit.saving || !edit.hasChanges || edit.name.trim().length < 2} className="rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/80 px-4 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-50">
            {edit.saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>

      {edit.message && <p role="status" className="text-sm text-emerald-800 dark:text-telemetry-volt">{edit.message}</p>}
      {edit.error && <p role="alert" className="text-sm text-telemetry-alert">{edit.error}</p>}
    </article>
  );
}
