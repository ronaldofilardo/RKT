'use client';

import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { useProfilePublic } from '@/app/dados-pessoais/useProfilePublic';
import { PersonalDataSection } from '@/app/dados-pessoais/personal-data-section';
import { AccountDeletionSection } from '@/app/dados-pessoais/account-deletion-section';
import { GuardianDependentsDataList } from './guardian-dependents-data-list';

interface GuardianTabDadosPessoaisProps {
  dependents?: DependentSummary[];
  onDependentUpdated?: () => void;
}

/** Aba Meus Dados do Responsável Legal — dados pessoais e dos dependentes. */
export function GuardianTabDadosPessoais({ dependents = [], onDependentUpdated }: GuardianTabDadosPessoaisProps) {
  const profile = useProfilePublic();

  if (profile.loading) {
    return <p className="text-sm text-telemetry-text-muted">Carregando dados pessoais...</p>;
  }

  return (
    <div className="space-y-6">
      <PersonalDataSection
        name={profile.name}
        cpf={profile.cpf}
        birthDate={profile.birthDate}
        minor={false}
        saving={profile.saving}
        message={profile.personalMessage}
        error={profile.personalError}
        onSaveName={profile.savePersonalData}
      />
      <GuardianDependentsDataList dependents={dependents} onDependentUpdated={onDependentUpdated} />
      <AccountDeletionSection userId={profile.userId} minor={false} clubOnly={false} />
    </div>
  );
}
