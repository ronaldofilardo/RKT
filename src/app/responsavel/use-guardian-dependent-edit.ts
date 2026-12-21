'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { requestDependentUpdate } from './guardian-dependent.api';

export function useGuardianDependentEdit(dependent: DependentSummary, onUpdated?: () => void) {
  const [name, setName] = useState(dependent.name);
  const [nickname, setNickname] = useState(dependent.nickname ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(dependent.name);
    setNickname(dependent.nickname ?? '');
  }, [dependent.name, dependent.nickname]);

  const hasChanges = name.trim() !== dependent.name || nickname.trim() !== (dependent.nickname ?? '');

  const submit = useCallback(async () => {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const { status, body } = await requestDependentUpdate(dependent.playerId, {
        name: name.trim(),
        nickname: nickname.trim() || null,
      });
      if (status === 409) {
        setError(body.message ?? 'Este apelido já está em uso. Escolha outro.');
      } else if (status >= 400) {
        setError(body.message ?? 'Não foi possível salvar os dados do dependente.');
      } else {
        setMessage('Dados do dependente atualizados com sucesso.');
        onUpdated?.();
      }
    } catch {
      setError('Erro ao salvar os dados do dependente.');
    } finally {
      setSaving(false);
    }
  }, [dependent.playerId, name, nickname, onUpdated]);

  return { name, setName, nickname, setNickname, saving, message, error, hasChanges, submit };
}
