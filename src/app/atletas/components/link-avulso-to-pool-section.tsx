'use client';

import { useState } from 'react';
import {
  requestAvulsoPoolLink,
  searchPoolCandidates,
  type PoolLinkCandidate,
} from '@/lib/athlete-claims.api';

interface LinkAvulsoToPoolSectionProps {
  avulsoPlayerId: string;
  avulsoName: string;
}

export function LinkAvulsoToPoolSection({ avulsoPlayerId, avulsoName }: LinkAvulsoToPoolSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<PoolLinkCandidate[]>([]);
  const [searching, setSearching] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSearch = async () => {
    const q = query.trim();
    if (q.length < 2) return;
    setSearching(true);
    setStatusMsg(null);
    try {
      const list = (await searchPoolCandidates(q)).filter((c) => c.id !== avulsoPlayerId);
      setCandidates(list);
      if (list.length === 0) setStatusMsg('Nenhum atleta encontrado no pool público.');
    } catch {
      setStatusMsg('Erro ao buscar atletas no pool.');
    } finally {
      setSearching(false);
    }
  };

  const handleRequestLink = async (target: PoolLinkCandidate) => {
    setSubmittingId(target.id);
    setStatusMsg(null);
    try {
      const res = await requestAvulsoPoolLink(avulsoPlayerId, target.id);
      setStatusMsg(
        res.ok
          ? `Solicitação enviada para ${target.name}. Assim que confirmar, o histórico será unificado.`
          : (res.message ?? 'Não foi possível enviar a solicitação.'),
      );
      if (res.ok) setCandidates([]);
    } catch {
      setStatusMsg('Erro de conexão ao solicitar vínculo.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="mt-4 pt-3 border-t border-telemetry-border/20">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-telemetry-text-primary">Este atleta já criou conta no RKT?</p>
          <p className="text-[11px] text-telemetry-text-muted">
            Vincule &ldquo;{avulsoName}&rdquo; ao perfil no pool público para unificar o histórico após confirmação.
          </p>
        </div>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="px-2.5 py-1 rounded-lg text-xs font-medium border border-telemetry-border text-telemetry-text-secondary hover:bg-telemetry-card">
          {expanded ? 'Fechar' : 'Vincular conta'}
        </button>
      </div>
      {expanded && (
        <div className="mt-2.5 space-y-2">
          <div className="flex gap-2">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar nome no pool público..." className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-telemetry-bg-base border border-telemetry-border text-telemetry-text-primary" />
            <button type="button" onClick={handleSearch} disabled={searching || query.trim().length < 2} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-telemetry-accent text-telemetry-bg-base disabled:opacity-50">
              {searching ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
          {statusMsg && <p className="text-xs text-telemetry-text-secondary">{statusMsg}</p>}
          {candidates.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-telemetry-bg-base border border-telemetry-border/40 text-xs">
              <span className="truncate text-telemetry-text-primary">{c.name}{c.club ? ` · ${c.club}` : ''}</span>
              <button type="button" disabled={submittingId === c.id} onClick={() => handleRequestLink(c)} className="px-2.5 py-1 rounded bg-telemetry-accent/15 text-telemetry-accent font-medium hover:bg-telemetry-accent/25 disabled:opacity-50">
                Solicitar vínculo
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
