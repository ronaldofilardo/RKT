'use client';

import { useEffect, useState } from 'react';
import { isMinor } from '@/core/access/age';
import { FAMILY_ADULT_RELATIONSHIPS, type DependentRelationship } from '@/schemas/guardian-dependent';
import { createGuardianDependent } from './guardian-actions.api';

const ADULT_REL_SET = new Set<string>(FAMILY_ADULT_RELATIONSHIPS);

export interface CreatedAdultLinkState {
  token: string;
  expiresAt?: string;
  recipientName: string;
  playerId: string;
}

function isValidAdultBirthDate(birthDate: string): boolean {
  return Boolean(birthDate) && !Number.isNaN(new Date(birthDate).getTime()) && !isMinor(birthDate);
}

function normalizeRelationshipForAge(prev: DependentRelationship, isAdult: boolean): DependentRelationship {
  if (isAdult) return ADULT_REL_SET.has(prev) ? prev : 'CONJUGE';
  return ADULT_REL_SET.has(prev) ? 'PAI' : prev;
}

function hasAnyFormInput(fields: Array<string | boolean>): boolean {
  return fields.some((v) => (typeof v === 'string' ? Boolean(v.trim()) : v));
}

export function useAddDependentForm(onCreated: (playerId: string) => void) {
  const [minorName, setMinorName] = useState('');
  const [minorBirthDate, setMinorBirthDate] = useState('');
  const [minorCpf, setMinorCpf] = useState('');
  const [adultEmail, setAdultEmail] = useState('');
  const [relationship, setRelationship] = useState<DependentRelationship>('PAI');
  const [dataConsent, setDataConsent] = useState(false);
  const [broadcastConsent, setBroadcastConsent] = useState(false);
  const [statsConsent, setStatsConsent] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<CreatedAdultLinkState | null>(null);

  const isAdultDate = isValidAdultBirthDate(minorBirthDate);
  useEffect(() => {
    setRelationship((prev) => normalizeRelationshipForAge(prev, isAdultDate));
  }, [isAdultDate]);

  const hasChanges = hasAnyFormInput([minorName, minorBirthDate, minorCpf, adultEmail, dataConsent, broadcastConsent, statsConsent, declaration]);
  const canSubmit = isAdultDate ? Boolean(minorName && minorBirthDate && adultEmail.trim()) : Boolean(minorName && minorBirthDate && dataConsent && declaration);

  const reset = () => {
    setMinorName(''); setMinorBirthDate(''); setMinorCpf(''); setAdultEmail(''); setRelationship('PAI');
    setDataConsent(false); setBroadcastConsent(false); setStatsConsent(false); setDeclaration(false); setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setSubmitting(true);
    try {
      const purposes = isAdultDate ? [] : ['DATA', broadcastConsent && 'BROADCAST', statsConsent && 'STATS'].filter(Boolean) as string[];
      const result = await createGuardianDependent({
        minorName, minorBirthDate, minorCpf: minorCpf || undefined,
        adultEmail: isAdultDate ? adultEmail.trim() : undefined,
        relationship, purposes, declaration: isAdultDate ? false : declaration, termsVersion: '2.0',
      });
      if (!result.ok) { setError(result.message); return; }
      const savedName = minorName;
      reset();
      if (result.adultBeneficiary && result.firstAccessToken) {
        setCreatedLink({ token: result.firstAccessToken, expiresAt: result.expiresAt, recipientName: result.recipientName ?? savedName, playerId: result.playerId });
        return;
      }
      onCreated(result.playerId);
    } catch { setError('Erro de conexão ao cadastrar dependente.'); } finally { setSubmitting(false); }
  };

  return {
    minorName, setMinorName, minorBirthDate, setMinorBirthDate, minorCpf, setMinorCpf,
    adultEmail, setAdultEmail, relationship, setRelationship,
    dataConsent, setDataConsent, broadcastConsent, setBroadcastConsent, statsConsent, setStatsConsent,
    declaration, setDeclaration, submitting, error, createdLink, setCreatedLink,
    isAdultDate, hasChanges, canSubmit, reset, submit,
  };
}
