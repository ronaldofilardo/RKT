'use client';

import dynamic from 'next/dynamic';
import type { BillingCycle } from '@/types/billing';
import type { ResponsavelAccessMode } from './responsavel-onboarding-logic';
import type { TermsTab } from './terms-privacy-modal';
import type { SignupFormController } from './use-signup-form';

const GestorOnboardingModal = dynamic(() => import('./gestor-onboarding-modal').then((m) => m.GestorOnboardingModal));
const ResponsavelOnboardingModal = dynamic(() => import('./responsavel-onboarding-modal').then((m) => m.ResponsavelOnboardingModal));
const SignupMinorWarningModal = dynamic(() => import('./signup-minor-warning-modal').then((m) => m.SignupMinorWarningModal));
const TermsPrivacyModal = dynamic(() => import('./terms-privacy-modal').then((m) => m.TermsPrivacyModal));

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
  const trimmedSecondary = form.secondaryValue.trim();
  const secondaryCredential = trimmedSecondary
    ? (form.expectsCpfSecondary ? { cpf: trimmedSecondary } : { email: trimmedSecondary })
    : {};

  return (
    <>
      {form.showGestorModal && (
        <GestorOnboardingModal
          open={form.showGestorModal}
          onOpenChange={form.setShowGestorModal}
          onSuccess={onGestorSuccess}
        />
      )}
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
            ...secondaryCredential,
            origem: form.origem,
          }}
        />
      )}
      {form.showMinorModal && (
        <SignupMinorWarningModal
          isOpen={form.showMinorModal}
          onClose={() => form.setShowMinorModal(false)}
          onSelectResponsavel={() => {
            form.setShowMinorModal(false);
            form.setRole('RESPONSAVEL');
          }}
        />
      )}
      {termsModalTab !== null && (
        <TermsPrivacyModal
          open={termsModalTab !== null}
          initialTab={termsModalTab ?? 'TERMOS'}
          onClose={onCloseTermsModal}
          onAccept={() => {
            form.setTermsAccepted(true);
            onCloseTermsModal();
          }}
        />
      )}
    </>
  );
}
