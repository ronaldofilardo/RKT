import type { BillingCycle } from '@/types/billing';
import { GestorOnboardingModal } from './gestor-onboarding-modal';
import { ResponsavelOnboardingModal } from './responsavel-onboarding-modal';
import type { ResponsavelAccessMode } from './responsavel-onboarding-logic';
import { SignupMinorWarningModal } from './signup-minor-warning-modal';
import { TermsPrivacyModal, type TermsTab } from './terms-privacy-modal';
import type { SignupFormController } from './use-signup-form';

interface SignupModalsProps {
  form: SignupFormController;
  termsModalTab: TermsTab | null;
  onCloseTermsModal: () => void;
  onGestorSuccess: () => void;
  onResponsavelSuccess: () => void;
  initialGuardianMode: ResponsavelAccessMode;
  initialCycle: BillingCycle;
}

export function SignupModals({
  form,
  termsModalTab,
  onCloseTermsModal,
  onGestorSuccess,
  onResponsavelSuccess,
  initialGuardianMode,
  initialCycle,
}: SignupModalsProps) {
  return (
    <>
      <GestorOnboardingModal
        open={form.showGestorModal}
        onOpenChange={form.setShowGestorModal}
        onSuccess={onGestorSuccess}
      />
      {form.showResponsavelModal && (
        <ResponsavelOnboardingModal
          open={form.showResponsavelModal}
          onOpenChange={form.setShowResponsavelModal}
          onSuccess={onResponsavelSuccess}
          initialAccessMode={initialGuardianMode}
          initialCycle={initialCycle}
          credentials={{
            name: form.name,
            identifier: form.identifier,
            password: form.password,
            origem: form.origem,
          }}
        />
      )}
      <SignupMinorWarningModal
        isOpen={form.showMinorModal}
        onClose={() => form.setShowMinorModal(false)}
        onSelectResponsavel={() => {
          form.setShowMinorModal(false);
          form.setRole('RESPONSAVEL');
        }}
      />
      <TermsPrivacyModal
        open={termsModalTab !== null}
        initialTab={termsModalTab ?? 'TERMOS'}
        onClose={onCloseTermsModal}
        onAccept={() => {
          form.setTermsAccepted(true);
          onCloseTermsModal();
        }}
      />
    </>
  );
}
