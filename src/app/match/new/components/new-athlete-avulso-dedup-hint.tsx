'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Athlete } from '../types';
import { fetchCreatorAvulsosList } from './creator-avulsos.api';

interface NewAthleteAvulsoDedupHintProps {
  isAvulso: boolean;
  name: string;
  onSelectExisting?: (athlete: Athlete) => void;
}

function normalizeName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function NewAthleteAvulsoDedupHint({
  isAvulso,
  name,
  onSelectExisting,
}: NewAthleteAvulsoDedupHintProps) {
  const [avulsos, setAvulsos] = useState<Athlete[]>([]);

  useEffect(() => {
    if (!isAvulso) return;
    let active = true;
    fetchCreatorAvulsosList()
      .then((list) => { if (active) setAvulsos(list); })
      .catch(() => {});
    return () => { active = false; };
  }, [isAvulso]);

  const match = useMemo(() => {
    if (!isAvulso) return null;
    const normalized = normalizeName(name);
    if (normalized.length < 2) return null;
    return avulsos.find((a) => normalizeName(a.name) === normalized) ?? null;
  }, [isAvulso, name, avulsos]);

  if (!match) return null;

  return (
    <div
      role="status"
      className="p-2.5 rounded-lg bg-telemetry-alert/10 border border-telemetry-alert/30 text-xs text-telemetry-text-primary flex flex-wrap items-center justify-between gap-2"
    >
      <span>
        Você já cadastrou um atleta avulso chamado <strong>{match.name}</strong>. Use o cadastro existente para não dividir o histórico.
      </span>
      {onSelectExisting && (
        <button
          type="button"
          onClick={() => onSelectExisting(match)}
          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-telemetry-alert/20 text-telemetry-alert hover:bg-telemetry-alert/30 cursor-pointer shrink-0"
        >
          Usar existente
        </button>
      )}
    </div>
  );
}
