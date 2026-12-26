'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatCpfInput, formatIdentifierInput, isEmailIdentifier, validateOptionalCpf, validateOptionalEmail, validateSignupField, type SignupField } from './signup-validation.logic';
import { buildSignupRequestBody, postSignupPayload, resolveSignupPreSubmitModal, validateSignupSubmitFields } from './signup-submit.logic';

export type SignupRole = 'ATLETA' | 'TREINADOR' | 'GESTOR' | 'RESPONSAVEL';
export type SignupRoleSelection = SignupRole | '';

export function useSignupForm(initialRole: SignupRoleSelection) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const origem = searchParams.get('origem') ?? undefined;
  const inviteToken = searchParams.get('convite') ?? undefined;
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [secondaryValue, setSecondaryValue] = useState('');
  const [secondaryError, setSecondaryError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<SignupRoleSelection>(initialRole);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SignupField, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>({});
  const [loading, setLoading] = useState(false);
  const [showGestorModal, setShowGestorModal] = useState(false);
  const [showResponsavelModal, setShowResponsavelModal] = useState(false);
  const [showMinorModal, setShowMinorModal] = useState(false);
  const [birthDate, setBirthDate] = useState('');

  const values: Record<SignupField, string> = { name, identifier, password };
  const setFieldError = (field: SignupField, msg: string | null) => setFieldErrors((p) => ({ ...p, [field]: msg ?? undefined }));
  const expectsCpfSecondary = !identifier.trim() || isEmailIdentifier(identifier);

  const handleBlur = (f: SignupField) => { setTouched((p) => ({ ...p, [f]: true })); setFieldError(f, validateSignupField(f, values[f])); };
  const handleNameChange = (val: string) => { setName(val); if (touched.name) setFieldError('name', validateSignupField('name', val)); };
  const handleIdentifierChange = (val: string) => { const n = formatIdentifierInput(val); setIdentifier(n); if (touched.identifier) setFieldError('identifier', validateSignupField('identifier', n)); };
  const handlePasswordChange = (val: string) => { setPassword(val); if (touched.password) setFieldError('password', validateSignupField('password', val)); };
  const handleSecondaryChange = (val: string) => {
    const next = expectsCpfSecondary ? formatCpfInput(val) : val;
    setSecondaryValue(next);
    if (secondaryError) setSecondaryError(expectsCpfSecondary ? validateOptionalCpf(next) : validateOptionalEmail(next));
  };
  const handleSecondaryBlur = () => setSecondaryError(expectsCpfSecondary ? validateOptionalCpf(secondaryValue) : validateOptionalEmail(secondaryValue));

  async function handleSubmit(e: React.FormEvent, redirectOverride?: string, planSelection?: { planId?: string | null; cycle?: string | null }) {
    e.preventDefault();
    setError(null);
    if (!termsAccepted) return setError('Aceite os Termos de Uso e a Política de Privacidade para continuar');
    if (role === 'GESTOR') return setShowGestorModal(true);
    const { nextErrors, secErr, hasErrors } = validateSignupSubmitFields({ name, identifier, password, secondaryValue, expectsCpfSecondary });
    setTouched({ name: true, identifier: true, password: true }); setFieldErrors(nextErrors); setSecondaryError(secErr);
    if (hasErrors) return;
    if (!role) return setError('Selecione o seu perfil para continuar');
    const modal = resolveSignupPreSubmitModal(role, birthDate);
    if (modal === 'MINOR') return setShowMinorModal(true);
    if (modal === 'RESPONSAVEL') return setShowResponsavelModal(true);

    setLoading(true);
    let succeeded = false;
    try {
      const result = await postSignupPayload(buildSignupRequestBody({
        name, identifier, secondaryValue, expectsCpfSecondary, password, role, birthDate, origem, inviteToken,
        planId: planSelection?.planId, cycle: planSelection?.cycle,
      }));
      if (!result.ok) { setError(result.error ?? 'Erro ao criar conta'); return; }
      succeeded = true;
      const destination = redirectOverride ?? '/login';
      if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
        window.location.assign(destination);
      } else {
        router.push(destination as any);
      }
    } catch { setError('Sem conexão. Verifique sua internet e tente novamente.'); } finally {
      if (!succeeded) setLoading(false);
    }
  }

  return {
    name, identifier, secondaryValue, secondaryError, expectsCpfSecondary, password, role, termsAccepted, error, fieldErrors, touched, loading, origem,
    showGestorModal, showResponsavelModal, showMinorModal, birthDate,
    setRole, setTermsAccepted, setShowGestorModal, setShowResponsavelModal, setShowMinorModal, setBirthDate,
    handleNameChange, handleIdentifierChange, handleSecondaryChange, handleSecondaryBlur, handlePasswordChange, handleBlur, handleSubmit,
  };
}

export type SignupFormController = ReturnType<typeof useSignupForm>;
