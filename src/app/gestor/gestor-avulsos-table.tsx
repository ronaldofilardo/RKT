'use client';

import { useCallback, useEffect, useState } from 'react';
import { AvulsoBadge } from '@/components/athlete/avulso-badge';
import { normalizeSearchText } from '@/lib/validators/postel';
import { EditAthleteModal, type EditAthleteSavePayload } from '@/app/atletas/EditAthleteModal';
import {
  deleteGestorAvulso,
  fetchGestorAvulsos,
  updateGestorAvulso,
  type GestorAvulsoItem,
} from './gestor-avulsos.api';

export function GestorAvulsosTable() {
  const [items, setItems] = useState<GestorAvulsoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<GestorAvulsoItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await fetchGestorAvulsos());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar avulsos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filtered = items.filter((a) => !normalizeSearchText(search) || normalizeSearchText(a.name).includes(normalizeSearchText(search)));

  const handleSave = async (payload: EditAthleteSavePayload) => {
    if (!editing) return;
    await updateGestorAvulso(editing.id, payload);
    setEditing(null);
    await load();
  };

  const handleDelete = async (item: GestorAvulsoItem) => {
    setDeletingId(item.id);
    setError(null);
    const res = await deleteGestorAvulso(item.id).catch(() => ({ ok: false, message: 'Erro de conexão' }));
    setDeletingId(null);
    if (!res.ok) setError(res.message ?? 'Não foi possível excluir este atleta avulso.');
    else await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-telemetry-text-primary">Atletas Avulsos</h3>
          <p className="text-xs text-telemetry-text-muted">Adversários sem conta cadastrados por você em partidas. Edite ou vincule quando criarem conta no RKT.</p>
        </div>
        <input
          type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar avulso..."
          className="px-3 py-1.5 text-sm rounded-lg bg-telemetry-card border border-telemetry-border/25 text-telemetry-text-primary w-56"
        />
      </div>

      {error && <div role="alert" className="p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm">{error}</div>}

      {loading ? (
        <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-8 text-center text-sm text-telemetry-text-muted">Carregando atletas avulsos...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-8 text-center text-sm text-telemetry-text-muted">
          Nenhum atleta avulso encontrado.
        </div>
      ) : (
        <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 divide-y divide-telemetry-border/15">
          {filtered.map((item) => (
            <div key={item.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-sm text-telemetry-text-primary truncate">{item.name}</span>
                <AvulsoBadge />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => setEditing(item)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-telemetry-blue text-white hover:opacity-90 cursor-pointer">
                  Editar / Vincular
                </button>
                <button type="button" disabled={deletingId === item.id} onClick={() => handleDelete(item)} className="px-3 py-1.5 rounded-lg text-xs font-medium border border-telemetry-border/30 text-telemetry-text-secondary hover:bg-telemetry-elevated disabled:opacity-50 cursor-pointer">
                  {deletingId === item.id ? 'Excluindo...' : 'Excluir'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <EditAthleteModal athlete={editing} isOpen={Boolean(editing)} title="Editar Atleta Avulso" onClose={() => setEditing(null)} onSave={handleSave} />
    </div>
  );
}
