'use client';

import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { useProfilePublic } from './useProfilePublic';
import { PersonalDataSection } from './personal-data-section';
import { PublicProfileSection } from './public-profile-section';
import { AccountDeletionSection } from './account-deletion-section';
import { SubscriptionCancelSection } from './subscription-cancel-section';

export default function DadosPessoaisPage() {
  const profile = useProfilePublic();

  return (
    <div className="min-h-screen bg-telemetry-base text-telemetry-text-primary">
      <DashboardChrome title="Dados Pessoais" />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <h1 className="text-2xl font-bold">Dados Pessoais</h1>
        <PersonalDataSection
          name={profile.name}
          cpf={profile.cpf}
          birthDate={profile.birthDate}
          minor={profile.minor}
          readOnlyReason={profile.readOnlyReason}
          saving={profile.saving}
          message={profile.personalMessage}
          error={profile.personalError}
          onSaveName={profile.savePersonalData}
        />
        <PublicProfileSection
          playerId={profile.playerId}
          nickname={profile.nickname}
          poolVisible={profile.poolVisible}
          minor={profile.minor}
          clubOnly={profile.clubOnly}
          loading={profile.loading}
          saving={profile.saving}
          message={profile.publicMessage}
          error={profile.publicError}
          saveNickname={profile.saveNickname}
          toggleVisibility={profile.toggleVisibility}
        />
        <SubscriptionCancelSection
          billingStatus={profile.billingStatus}
          billingTarget={profile.billingTarget}
          billingPlanId={profile.billingPlanId}
          minor={profile.minor}
          clubOnly={profile.clubOnly}
        />
        <AccountDeletionSection userId={profile.userId} minor={profile.minor} clubOnly={profile.clubOnly} />
      </main>
    </div>
  );
}
