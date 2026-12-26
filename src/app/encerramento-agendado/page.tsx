'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfilePublic } from '@/app/dados-pessoais/useProfilePublic';

export default function EncerramentoAgendadoPage() {
  const profile = useProfilePublic();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCancelClosure = async () => {
    if (!profile.userId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(profile.userId)}/closure-request`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Não foi possível cancelar o encerramento.');
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cancelar encerramento.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-telemetry-orange/40 bg-telemetry-card p-6 space-y-4 text-center">
        <h1 className="text-xl font-bold">Encerramento agendado</h1>
        <p className="text-sm text-telemetry-text-muted">
          Sua conta está na carência de arrependimento de 7 dias. Durante esse período, o acesso operacional fica suspenso.
        </p>
        {error && <p className="text-xs text-telemetry-error">{error}</p>}
        <button
          type="button"
          disabled={busy || !profile.userId}
          aria-busy={busy}
          onClick={handleCancelClosure}
          className="w-full rounded-xl bg-telemetry-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-telemetry-blue-light disabled:opacity-50"
        >
          {busy ? 'Cancelando...' : 'Cancelar encerramento e reativar conta'}
        </button>
      </div>
    </main>
  );
}
