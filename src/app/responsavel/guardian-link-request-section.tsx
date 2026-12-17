'use client';

import { useEffect, useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

interface EntityHit { id: string; kind: 'CT' | 'COACH'; name: string; city?: string | null; }

function formatIndicateFeedback(resOk: boolean, json: Record<string, unknown>, dependentName: string, targetName: string): string {
  if (!resOk) return (typeof json.message === 'string' && json.message) || 'Erro ao solicitar vínculo.';
  const data = json.data as { alreadyExists?: boolean; status?: string } | undefined;
  if (data?.alreadyExists && data.status === 'ACTIVE') return `${dependentName} já possui vínculo ativo com ${targetName}.`;
  if (data?.alreadyExists && data.status === 'PENDING') return `Já existe solicitação pendente de ${dependentName} para ${targetName}.`;
  return `Solicitação enviada para ${targetName} (${dependentName}). Acompanhe na aba Avisos.`;
}

export function GuardianLinkRequestSection({ dependents }: { dependents: DependentSummary[] }) {
  const [playerId, setPlayerId] = useState(dependents[0]?.playerId ?? '');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EntityHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (dependents.length > 0 && !dependents.some((d) => d.playerId === playerId)) {
      setPlayerId(dependents[0].playerId);
    }
  }, [dependents, playerId]);

  const selected = dependents.find((d) => d.playerId === playerId) ?? dependents[0];
  if (!selected) return null;

  const handleSearch = async () => {
    if (query.trim().length < 2) return setFeedback('Digite ao menos 2 letras para buscar.');
    setSearching(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/entities/search?q=${encodeURIComponent(query.trim())}&type=ALL`, { cache: 'no-store' });
      const json = await res.json();
      setResults(Array.isArray(json.data?.items) ? json.data.items : []);
    } finally {
      setSearching(false);
    }
  };

  const handleRequest = async (hit: EntityHit) => {
    setSubmittingId(hit.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/guardians/me/indicate-staff', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: selected.playerId, indication: { kind: hit.kind, targetId: hit.id } }),
      });
      const json = await res.json();
      setFeedback(formatIndicateFeedback(res.ok, json, selected.name, hit.name));
    } finally { setSubmittingId(null); }
  };

  return (
    <section className="bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-5 space-y-3 shadow-sm">
      <div>
        <h3 className="text-sm font-bold text-telemetry-text-primary">Solicitar Vínculo a Clube ou Treinador</h3>
        <p className="text-xs text-telemetry-text-muted">Solicite o ingresso de qualquer dependente em um ou mais clubes/treinadores.</p>
      </div>
      {!selected.consents.DATA && (
        <p className="text-xs text-amber-400">O consentimento DATA precisa estar ativo para que o clube ou treinador aceite a solicitação.</p>
      )}
      {dependents.length > 1 && (
        <select value={selected.playerId} onChange={(e) => setPlayerId(e.target.value)} className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary">
          {dependents.map((d) => <option key={d.playerId} value={d.playerId}>{d.name}</option>)}
        </select>
      )}
      <div className="flex gap-2">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar clube ou treinador particular..." className="flex-1 rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary" />
        <button type="button" onClick={handleSearch} disabled={searching} className="px-3 py-2 rounded-lg bg-telemetry-blue text-white text-xs font-semibold">
          {searching ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
      {feedback && <p className="text-xs text-telemetry-blue-light">{feedback}</p>}
      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((hit) => (
            <li key={`${hit.kind}-${hit.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-telemetry-border/20 bg-telemetry-elevated/20 p-3">
              <div className="text-xs">
                <span className="font-semibold text-telemetry-text-primary">{hit.name}</span>
                <span className="ml-2 text-[10px] uppercase text-telemetry-text-muted">{hit.kind === 'COACH' ? 'Treinador' : 'Clube'}</span>
              </div>
              <button type="button" disabled={submittingId === hit.id} onClick={() => handleRequest(hit)} className="px-3 py-1 rounded-lg bg-telemetry-blue text-white text-xs font-semibold disabled:opacity-50">
                {submittingId === hit.id ? 'Enviando...' : 'Solicitar vínculo'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
