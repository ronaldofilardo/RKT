'use client';

import { useEffect, useState } from 'react';

interface OverdueItem {
  id: string;
  name: string;
  email: string;
  deletionScheduledFor: string | null;
}

export function OverdueAnonymizePanel() {
  const [items, setItems] = useState<OverdueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch('/api/suporte/encerramentos/anonymize-overdue');
    const data = await res.json().catch(() => ({ items: [] }));
    setItems(Array.isArray(data.items) ? data.items : []);
  };

  useEffect(() => { void load(); }, []);

  if (items.length === 0 && !message) return null;

  const processOverdue = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/suporte/encerramentos/anonymize-overdue', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      setMessage(`Anonimizadas: ${data.anonymizedCount ?? 0}. Adiadas (partida em andamento): ${data.deferredIds?.length ?? 0}.`);
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-telemetry-error/40 bg-telemetry-card p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-telemetry-error">
            Pendentes de anonimização (carência vencida: {items.length})
          </h3>
          <p className="text-xs text-telemetry-text-muted">
            Contas que ultrapassaram 7 dias de arrependimento e aguardam limpeza definitiva (prazo legal: até 30 dias).
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={processOverdue}
            className="rounded-lg bg-telemetry-error px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Anonimizando...' : 'Anonimizar vencidas'}
          </button>
        )}
      </div>
      {message && <p className="text-xs text-telemetry-volt">{message}</p>}
    </div>
  );
}
