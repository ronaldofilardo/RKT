import { validateOptionalCpf, validateOptionalEmail, validateSignupField, type SignupField } from './signup-validation.logic';
import { isMinor } from '@/core/access/age';

export function validateSignupSubmitFields(params: {
  name: string;
  identifier: string;
  password: string;
  secondaryValue: string;
  expectsCpfSecondary: boolean;
}) {
  const nextErrors: Partial<Record<SignupField, string>> = {};
  const nErr = validateSignupField('name', params.name);
  const iErr = validateSignupField('identifier', params.identifier);
  const pErr = validateSignupField('password', params.password);
  const secErr = params.expectsCpfSecondary
    ? validateOptionalCpf(params.secondaryValue)
    : validateOptionalEmail(params.secondaryValue);
  if (nErr) nextErrors.name = nErr;
  if (iErr) nextErrors.identifier = iErr;
  if (pErr) nextErrors.password = pErr;
  return { nextErrors, secErr, hasErrors: Object.keys(nextErrors).length > 0 || Boolean(secErr) };
}

export function resolveSignupPreSubmitModal(role: string, birthDate: string): 'MINOR' | 'RESPONSAVEL' | null {
  if (role === 'ATLETA' && birthDate && isMinor(birthDate, new Date())) return 'MINOR';
  if (role === 'RESPONSAVEL') return 'RESPONSAVEL';
  return null;
}

export function buildSignupRequestBody(params: {
  name: string;
  identifier: string;
  secondaryValue: string;
  expectsCpfSecondary: boolean;
  password: string;
  role: string;
  birthDate: string;
  origem?: string;
  inviteToken?: string;
  planId?: string | null;
  cycle?: string | null;
}): Record<string, unknown> {
  const trimmedSec = params.secondaryValue.trim();
  const extra = trimmedSec ? (params.expectsCpfSecondary ? { cpf: trimmedSec } : { email: trimmedSec }) : {};
  return {
    name: params.name,
    identifier: params.identifier,
    ...extra,
    password: params.password,
    role: params.role,
    birthDate: params.role === 'ATLETA' ? params.birthDate : undefined,
    origem: params.origem,
    inviteToken: params.role === 'TREINADOR' ? params.inviteToken : undefined,
    planId: params.planId ?? undefined,
    cycle: params.cycle ?? undefined,
  };
}

export async function postSignupPayload(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: data.message || data.error || 'Erro ao criar conta' };
  return { ok: true };
}
