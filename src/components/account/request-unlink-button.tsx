'use client';

import { useState } from 'react';

interface RequestUnlinkButtonProps {
  ctId: string;
  targetType: 'ATHLETE' | 'COACH';
  playerId?: string;
  membershipId?: string;
  label?: string;
  onRequested?: () => void;
}

/** Solicita desvinculação de atleta ou treinador da academia (SLA: 5 dias úteis). */
export function RequestUnlinkButton({
  ctId,
  targetType,
  playerId,
  membershipId,
  label = 'Solicitar desvinculação',
  onRequested,
}: RequestUnlinkButtonProps) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/club-unlink-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ctId, targetType, playerId, membershipId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erro ao solicitar desvinculação.');
      setDone(true);
      onRequested?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar desvinculação.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <span className="text-xs text-telemetry-volt font-medium">
        Desvinculação solicitada (aprovação automática em até 5 dias úteis)
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={loading}
        aria-busy={loading}
        onClick={handleRequest}
        className="rounded-lg border border-telemetry-orange/40 bg-telemetry-orange/10 px-3 py-1.5 text-xs font-semibold text-telemetry-orange hover:bg-telemetry-orange/20 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Enviando...' : label}
      </button>
      {error && <span className="text-[11px] text-telemetry-error">{error}</span>}
    </div>
  );
}
