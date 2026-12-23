'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/brand-logo';
import { OnboardingCard } from './onboarding-card';
import { OnboardingStepper } from './onboarding-stepper';
import { OnboardingFooter } from './onboarding-footer';
import { useOnboarding } from './use-onboarding';

function OnboardingContent() {
  const {
    loading, saving, content, step, totalSteps, destination,
    dontShowAgain, setDontShowAgain, nextStep, previousStep, finish, openGuidedDemo,
  } = useOnboarding();

  if (loading) {
    return (
      <main className="min-h-screen bg-telemetry-base flex items-center justify-center p-4">
        <p className="text-sm font-medium text-telemetry-text-muted animate-pulse">Carregando introdução...</p>
      </main>
    );
  }

  if (!content || totalSteps === 0) {
    return (
      <main className="min-h-screen bg-telemetry-base flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md text-center space-y-4">
          <BrandLogo size="md" priority />
          <p className="text-sm text-telemetry-text-muted">Não foi possível abrir a introdução agora. Você pode ir direto para a tela principal.</p>
          <Link href={destination as any} className="inline-block bg-telemetry-blue hover:bg-telemetry-blue-light text-white font-semibold py-2.5 px-5 rounded-lg text-sm">
            Ir para o painel
          </Link>
        </div>
      </main>
    );
  }

  const isLast = step === totalSteps - 1;

  return (
    <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl space-y-5">
        <div className="flex justify-center"><BrandLogo size="md" priority /></div>
        <OnboardingStepper current={step} steps={content.steps} />
        <OnboardingCard
          content={content}
          step={content.steps[step]}
          index={step}
          total={totalSteps}
          onOpenGuidedDemo={openGuidedDemo}
        />
        <OnboardingFooter
          step={step} isLast={isLast} saving={saving}
          dontShowAgain={dontShowAgain} onToggleDontShow={setDontShowAgain}
          onPrevious={previousStep} onNext={nextStep}
          onSkip={() => { void finish('skip'); }}
          onComplete={() => { void finish('complete'); }}
        />
      </div>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-telemetry-base flex items-center justify-center p-4">
          <p className="text-sm font-medium text-telemetry-text-muted animate-pulse">Carregando introdução...</p>
        </main>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
