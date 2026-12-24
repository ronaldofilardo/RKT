'use client';

import { useCallback, useEffect, useState } from 'react';
import { isMinor } from '@/core/access/age';
import {
  fetchCurrentIdentity, fetchPlayerProfile, requestNicknameSave, requestPoolVisibility, requestPersonalDataSave,
} from './profile-public.api';
import { useProfileFeedback } from './use-profile-feedback';

export function useProfilePublic() {
  const [userId, setUserId] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [poolVisible, setPoolVisible] = useState(false);
  const [minor, setMinor] = useState(false);
  const [readOnlyReason, setReadOnlyReason] = useState<'MINOR' | 'CLUB_ONLY' | null>(null);
  const [billingStatus, setBillingStatus] = useState<string | null>(null);
  const [billingTarget, setBillingTarget] = useState<string | null>(null);
  const [billingPlanId, setBillingPlanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { personalMessage, personalError, setPersonalMessage, setPersonalError, clearPersonal, publicMessage, publicError, setPublicMessage, setPublicError, clearPublic } = useProfileFeedback();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const identity = await fetchCurrentIdentity();
        if (!identity || cancelled) return;
        setUserId(identity.userId);
        setName(identity.name);
        setCpf(identity.cpf);
        setReadOnlyReason(identity.personalDataReadOnlyReason ?? null);
        setBillingStatus(identity.billingStatus ?? null);
        setBillingTarget(identity.billingTarget ?? null);
        setBillingPlanId(identity.billingPlanId ?? null);
        if (!identity.playerId) return;
        setPlayerId(identity.playerId);
        const player = await fetchPlayerProfile(identity.playerId);
        if (!player || cancelled) return;
        setBirthDate(player.birthDate ?? null);
        setNickname(player.nickname ?? '');
        setPoolVisible(Boolean(player.poolVisible));
        setMinor(isMinor(player.birthDate ? new Date(player.birthDate) : null, new Date()));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const savePersonalData = useCallback(async (newName: string) => {
    setSaving(true); clearPersonal();
    try {
      const { status, body } = await requestPersonalDataSave(newName.trim());
      if (status >= 400) setPersonalError(body.message ?? 'Não foi possível salvar os dados pessoais.');
      else { setName(body.name ?? newName.trim()); setPersonalMessage('Dados pessoais atualizados com sucesso.'); }
    } catch {
      setPersonalError('Erro ao salvar os dados pessoais.');
    } finally { setSaving(false); }
  }, [clearPersonal, setPersonalError, setPersonalMessage]);

  const saveNickname = useCallback(async (value: string) => {
    if (!playerId) return;
    setSaving(true); clearPublic();
    try {
      const { status, body } = await requestNicknameSave(playerId, value.trim());
      if (status === 409) setPublicError('Este apelido já está em uso. Escolha outro.');
      else if (status >= 400) setPublicError(body.message ?? 'Não foi possível salvar o apelido.');
      else { setNickname(body.nickname ?? ''); setPublicMessage('Apelido salvo.'); }
    } catch {
      setPublicError('Não foi possível salvar o apelido.');
    } finally { setSaving(false); }
  }, [playerId, clearPublic, setPublicError, setPublicMessage]);

  const toggleVisibility = useCallback(async (visible: boolean) => {
    if (!playerId) return;
    setSaving(true); clearPublic();
    try {
      const { status, body } = await requestPoolVisibility(playerId, visible);
      if (status === 403) setPublicError(body.message ?? 'É necessário consentimento do responsável para atletas menores.');
      else if (status >= 400) setPublicError(body.message ?? 'Não foi possível alterar a visibilidade.');
      else {
        setPoolVisible(Boolean(body.data?.poolVisible));
        setPublicMessage(visible ? 'Você agora aparece no pool público.' : 'Você não aparece mais no pool público.');
      }
    } catch {
      setPublicError('Não foi possível alterar a visibilidade.');
    } finally { setSaving(false); }
  }, [playerId, clearPublic, setPublicError, setPublicMessage]);

  return {
    userId, playerId, name, cpf, birthDate, nickname, poolVisible, minor, loading, saving,
    readOnlyReason, clubOnly: readOnlyReason === 'CLUB_ONLY',
    billingStatus, billingTarget, billingPlanId,
    personalMessage, personalError, publicMessage, publicError,
    savePersonalData, saveNickname, toggleVisibility,
  };
}
