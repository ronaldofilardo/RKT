'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatCpfInput, formatIdentifierInput, isEmailIdentifier, validateOptionalCpf, validateOptionalEmail, validateSignupField, type SignupField } from './signup-validation.logic';
import { isMinor } from '@/core/access/age';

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

  async function handleSubmit(e: React.FormEvent, redirectOverride?: string) {
    e.preventDefault();
    setError(null);
    if (!termsAccepted) return setError('Aceite os Termos de Uso e a Política de Privacidade para continuar');
    if (role === 'GESTOR') return setShowGestorModal(true);
    const nextErrors: Partial<Record<SignupField, string>> = {};
    const nErr = validateSignupField('name', name); const iErr = validateSignupField('identifier', identifier); const pErr = validateSignupField('password', password);
    const secErr = expectsCpfSecondary ? validateOptionalCpf(secondaryValue) : validateOptionalEmail(secondaryValue);
    if (nErr) nextErrors.name = nErr; if (iErr) nextErrors.identifier = iErr; if (pErr) nextErrors.password = pErr;
    setTouched({ name: true, identifier: true, password: true }); setFieldErrors(nextErrors); setSecondaryError(secErr);
    if (Object.keys(nextErrors).length > 0 || secErr) return;
    if (!role) return setError('Selecione o seu perfil para continuar');
    if (role === 'ATLETA' && birthDate && isMinor(birthDate, new Date())) return setShowMinorModal(true);
    if (role === 'RESPONSAVEL') return setShowResponsavelModal(true);

    setLoading(true);
    try {
      const extra = secondaryValue.trim() ? (expectsCpfSecondary ? { cpf: secondaryValue.trim() } : { email: secondaryValue.trim() }) : {};
      const res = await fetch('/api/auth/signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, identifier, ...extra, password, role,
          birthDate: role === 'ATLETA' ? birthDate : undefined,
          origem,
          inviteToken: role === 'TREINADOR' ? inviteToken : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || data.error || 'Erro ao criar conta');
      else {
        const destination = redirectOverride ?? '/login';
        router.push(destination as any);
        if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') window.location.href = destination;
      }
    } catch { setError('Sem conexão. Verifique sua internet e tente novamente.'); } finally { setLoading(false); }
  }

  return {
    name, identifier, secondaryValue, secondaryError, expectsCpfSecondary, password, role, termsAccepted, error, fieldErrors, touched, loading, origem,
    showGestorModal, showResponsavelModal, showMinorModal, birthDate,
    setRole, setTermsAccepted, setShowGestorModal, setShowResponsavelModal, setShowMinorModal, setBirthDate,
    handleNameChange, handleIdentifierChange, handleSecondaryChange, handleSecondaryBlur, handlePasswordChange, handleBlur, handleSubmit,
  };
}

export type SignupFormController = ReturnType<typeof useSignupForm>;
