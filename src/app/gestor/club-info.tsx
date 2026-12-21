'use client';

import { useEffect, useState } from 'react';
import type { TrainingCenter } from '../suporte/types';
import { ClubSubTabNav } from './club-sub-tab-nav';
import { ClubDados } from './club-dados';
import { ClubGestorDados } from './club-gestor-dados';
import { ClubFinanceiro } from './club-financeiro';
import { ClubAutorizacoes } from './club-autorizacoes';
import type { ClubSubTab } from './types';

/** Aba Clube do Gestor com sub-abas Dados, Meus Dados, Financeiro e Autorizações. */
export function ClubInfo() {
  const [club, setClub] = useState<TrainingCenter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [subTab, setSubTab] = useState<ClubSubTab>(() => {
    if (typeof window === 'undefined') return 'dados';
    const q = new URLSearchParams(window.location.search).get('subtab') as ClubSubTab;
    return q && ['dados', 'meus-dados', 'financeiro', 'autorizacoes'].includes(q) ? q : 'dados';
  });

  const load = async () => {
    try {
      const res = await fetch('/api/gestor/club');
      if (!res.ok) throw new Error('Falha ao carregar dados do clube');
      const data = await res.json();
      setClub(data.data || data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados do clube');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="p-6"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue" /></div>;
  if (error) return <div className="p-6 bg-telemetry-error/10 border border-telemetry-error/20 text-telemetry-error rounded-xl max-w-md"><h2 className="font-bold mb-2">Erro</h2><p>{error}</p></div>;
  if (!club) return <div className="p-6">Nenhum dado de clube disponível.</div>;

  return (
    <div className="p-0 sm:p-6 space-y-4">
      <ClubSubTabNav subTab={subTab} onSubTabChange={setSubTab} />

      {subTab === 'dados' && (
        <ClubDados club={club} onEdit={() => setEditOpen(true)} onReload={load} editOpen={editOpen} setEditOpen={setEditOpen} />
      )}
      {subTab === 'meus-dados' && <ClubGestorDados />}
      {subTab === 'financeiro' && <ClubFinanceiro />}
      {subTab === 'autorizacoes' && <ClubAutorizacoes />}
    </div>
  );
}
