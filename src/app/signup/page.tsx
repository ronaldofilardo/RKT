"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { BrandLogo } from '@/components/ui/brand-logo';
import { useHydrated } from '@/hooks/use-hydrated';
import { SignupFormFields } from './signup-form-fields';
import { SignupPlanPicker } from './signup-plan-picker';
import { SignupModals } from './signup-modals';
import type { TermsTab } from './terms-privacy-modal';
import type { ResponsavelAccessMode } from './responsavel-onboarding-logic';
import { useSignupForm } from './use-signup-form';
import { useSignupPlans } from './use-signup-plans';
import {
  buildPostSignupRedirect,
  buildSignupSubmitLabel,
  resolveInitialPerfil,
} from './signup-plan-mapping.logic';

export default function SignupPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const searchParams = useSearchParams();
  const form = useSignupForm(resolveInitialPerfil(searchParams));
  const plans = useSignupPlans(form.role, searchParams);
  const [termsModalTab, setTermsModalTab] = useState<TermsTab | null>(null);

  const postSignupRedirect = buildPostSignupRedirect(form.role, plans.selectedPlanId, plans.cycle);
  const submitLabel = buildSignupSubmitLabel(form.role, form.loading, plans.selectedPlan);
  const initialGuardianMode: ResponsavelAccessMode =
    plans.selectedPlanId === 'RESPONSAVEL_PRO' || plans.selectedPlanId === 'FAMILY'
      ? (plans.selectedPlanId as ResponsavelAccessMode)
      : 'BASIC';

  const handleGestorSuccess = () => {
    form.setShowGestorModal(false);
    router.push(postSignupRedirect as any);
    if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
      window.location.href = postSignupRedirect;
    }
  };

  const planPicker = (
    <SignupPlanPicker
      isOpen={plans.isOpen}
      role={form.role}
      plans={plans.plansForRole}
      recommendedPlanId={plans.recommendedPlanId}
      selectedPlanId={plans.selectedPlanId}
      cycle={plans.cycle}
      optedFree={plans.optedFree}
      onCycleChange={plans.setCycle}
      onSelectPlan={plans.selectPlan}
      onChooseFree={plans.chooseFree}
    />
  );

  return (
    <div className="min-h-dvh flex items-center justify-center bg-telemetry-base p-4">
      <div className="bg-telemetry-card rounded-2xl shadow-xl border border-telemetry-border/10 p-8 w-full max-w-md">
        <div className="flex justify-center mb-6"><BrandLogo size="lg" priority /></div>
        <h1 className="text-2xl font-bold text-center text-telemetry-text-primary mb-2">Crie sua conta</h1>
        <p className="text-sm text-center text-telemetry-text-muted mb-6">Preencha seus dados para começar</p>
        {form.error && (
          <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">
            {form.error}
          </div>
        )}
        <form method="post" onSubmit={(e) => form.handleSubmit(e, postSignupRedirect, { planId: plans.selectedPlanId, cycle: plans.cycle })} className="flex flex-col gap-3">
          <SignupFormFields form={form} onOpenTermsModal={setTermsModalTab} planPicker={planPicker} onRoleInteract={plans.openForRole} />
          <button type="submit" disabled={!hydrated || form.loading} className="w-full bg-telemetry-blue hover:opacity-90 text-white font-semibold py-3 rounded-lg disabled:opacity-50 mt-2 transition-colors cursor-pointer shadow-sm">
            {submitLabel}
          </button>
          <div className="text-center text-xs text-telemetry-text-muted mt-3 border-t border-telemetry-border/10 pt-3">
            Já tem conta? <Link href="/login" className="text-telemetry-blue hover:text-telemetry-blue-light font-semibold hover:underline">Entrar</Link>
          </div>
        </form>
        <SignupModals
          form={form}
          termsModalTab={termsModalTab}
          onCloseTermsModal={() => setTermsModalTab(null)}
          onGestorSuccess={handleGestorSuccess}
          onResponsavelSuccess={() => form.setShowResponsavelModal(false)}
          initialGuardianMode={initialGuardianMode}
          initialCycle={plans.cycle}
        />
      </div>
    </div>
  );
}
