'use client';

import { useCallback, useEffect, useState } from 'react';
import { ClubRequestItem, type ClubOption } from './club-request-item';

export default function AtletaClubesPage() {
  const [clubs, setClubs] = useState<ClubOption[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadClubs = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/atletas/me/club-requests?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
      const data = await res.json();
      setClubs(Array.isArray(data.items) ? data.items : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClubs('');
  }, [loadClubs]);

  const handleRequest = async (ctId: string) => {
    setSubmittingId(ctId);
    setFeedback(null);
    try {
      const res = await fetch('/api/atletas/me/club-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ctId }),
      });
      const data = await res.json();
      setFeedback(res.ok ? 'Solicitação enviada ao clube.' : data.message ?? 'Erro ao solicitar inclusão.');
      if (res.ok) await loadClubs(query);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-bold text-telemetry-text-primary">Vincular a um Clube</h1>
        <p className="text-xs sm:text-sm text-telemetry-text-secondary">
          Solicite inclusão a um clube ou academia. Sua conta pessoal continua ativa mesmo se o vínculo for encerrado ou o clube ficar sem plano.
        </p>
      </header>

      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar clube por nome..."
          className="flex-1 rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-sm text-telemetry-text-primary"
        />
        <button type="button" onClick={() => loadClubs(query)} className="px-4 py-2 rounded-lg bg-telemetry-blue text-white text-sm font-medium">
          Buscar
        </button>
      </div>

      {feedback && <p className="text-xs sm:text-sm text-telemetry-blue-light">{feedback}</p>}

      {loading ? (
        <p className="text-sm text-telemetry-text-muted">Carregando clubes...</p>
      ) : clubs.length === 0 ? (
        <p className="text-sm text-telemetry-text-muted">Nenhum clube encontrado.</p>
      ) : (
        <ul className="space-y-3">
          {clubs.map((club) => (
            <ClubRequestItem key={club.id} club={club} submitting={submittingId === club.id} onRequest={handleRequest} />
          ))}
        </ul>
      )}
    </div>
  );
}
