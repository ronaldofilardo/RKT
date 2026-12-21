'use client';

import { useProfilePublic } from '@/app/dados-pessoais/useProfilePublic';
import { PersonalDataSection } from '@/app/dados-pessoais/personal-data-section';

/** Sub-aba Meus Dados do Gestor — dados pessoais (CPF não editável). */
export function ClubGestorDados() {
  const profile = useProfilePublic();

  if (profile.loading) {
    return <p className="text-sm text-telemetry-text-muted">Carregando dados pessoais...</p>;
  }

  return (
    <div className="space-y-4">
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
      <p className="text-xs text-telemetry-text-muted">
        O encerramento do clube deve ser solicitado na sub-aba Dados do Clube.
      </p>
    </div>
  );
}
