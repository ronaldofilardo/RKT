'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { BillingCycle } from '@/types/billing';
import {
  buildGuardianProfile, goToResponsavelPanel, initialMinor, togglePurpose, validateMinor,
  type ResponsavelAccessMode, type ResponsavelMinorForm, type ResponsavelPurpose, type ResponsavelSignupInput,
} from './responsavel-onboarding-logic';
import { postGuardianSignup, postStaffIndication } from './responsavel-api.logic';
import type { StaffIndicationInput } from '@/schemas/guardian';

export type ResponsavelStep = 1 | 2 | 3;

export interface ResponsavelOnboardingOptions {
  initialAccessMode?: ResponsavelAccessMode;
  initialCycle?: BillingCycle;
}

/** Orquestra as 3 etapas do modal: modo → menor (signup atômico) → equipe técnica. */
export function useResponsavelOnboarding(onSuccess: () => void, options?: ResponsavelOnboardingOptions) {
  const router = useRouter();
  const [step, setStep] = useState<ResponsavelStep>(1);
  const [accessMode, setAccessMode] = useState<ResponsavelAccessMode>(options?.initialAccessMode ?? 'BASIC');
  const [minor, setMinor] = useState<ResponsavelMinorForm>(initialMinor);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [staffIndication, setStaffIndication] = useState<StaffIndicationInput | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setMinorField = <K extends keyof ResponsavelMinorForm>(key: K, value: ResponsavelMinorForm[K]) =>
    setMinor((prev) => ({ ...prev, [key]: value }));

  const toggleConsent = (purpose: ResponsavelPurpose) =>
    setMinor((prev) => ({ ...prev, purposes: togglePurpose(prev.purposes, purpose) }));

  const finish = () => goToResponsavelPanel((path) => void router.push(path), onSuccess, accessMode, options?.initialCycle);

  async function submitMinorAccount(input: ResponsavelSignupInput): Promise<boolean> {
    const invalid = validateMinor(minor);
    if (invalid) { setError(invalid); return false; }
    setError(null);
    setSubmitting(true);
    const result = await postGuardianSignup({
      name: input.name, identifier: input.identifier, password: input.password,
      ...(input.cpf ? { cpf: input.cpf } : {}),
      ...(input.email ? { email: input.email } : {}),
      role: 'RESPONSAVEL', origem: input.origem,
      guardianProfile: buildGuardianProfile(accessMode, minor),
    });
    setSubmitting(false);
    if (!result.ok) { setError(result.message); return false; }
    setPlayerId(result.data.playerId ?? null);
    setStep(3);
    return true;
  }

  async function submitStaffIndication(): Promise<boolean> {
    if (!staffIndication || !playerId) { finish(); return true; }
    setError(null);
    setSubmitting(true);
    const result = await postStaffIndication(playerId, staffIndication);
    setSubmitting(false);
    if (!result.ok) { setError(result.message); return false; }
    if (result.data.kind === 'EXTERNAL_COACH' && result.data.inviteUrl) {
      setInviteUrl(result.data.inviteUrl);
      return true;
    }
    finish();
    return true;
  }

  return {
    step, setStep, accessMode, setAccessMode, minor, setMinorField, toggleConsent,
    staffIndication, setStaffIndication, inviteUrl, submitting, error, setError,
    submitMinorAccount, submitStaffIndication, finish,
  };
}
