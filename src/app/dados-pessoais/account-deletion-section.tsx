'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface AccountDeletionSectionProps {
  userId: string | null;
  minor?: boolean;
  clubOnly?: boolean;
}

/** Seção de encerramento de conta e anonimização seletiva (LGPD Art. 18 e B.2 cl. 7.2-7.3). */
export function AccountDeletionSection({ userId, minor = false, clubOnly = false }: AccountDeletionSectionProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (minor || clubOnly || !userId) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${userId}/anonymize`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Falha ao encerrar conta.');
      setConfirmOpen(false);
      if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
        window.location.replace('/login?exit=1');
      } else {
        router.push('/login?exit=1');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao encerrar conta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-telemetry-error/30 bg-telemetry-card p-4 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-telemetry-error">Encerramento de Conta</h2>
        <p className="text-xs text-telemetry-text-muted mt-1">
          Ao encerrar sua conta, você perde o acesso imediatamente. Partidas registradas por outros usuários são preservadas com seu nome anonimizado (B.2 cl. 7.3).
        </p>
      </div>

      {error && <p className="text-xs text-telemetry-error">{error}</p>}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="rounded-lg border border-telemetry-error/40 bg-telemetry-error/10 px-4 py-1.5 text-xs font-semibold text-telemetry-error hover:bg-telemetry-error/20 transition-colors"
        >
          Encerrar minha conta
        </button>
      </div>

      <ConfirmAlertDialog
        open={confirmOpen}
        title="Encerrar conta permanentemente?"
        description="Seu acesso será revogado imediatamente e seus dados civis serão anonimizados. Partidas criadas por outros usuários permanecerão no histórico deles com o nome 'Atleta Anonimizado' (B.2 cl. 7.3)."
        confirmLabel="Confirmar encerramento"
        variant="danger"
        loading={submitting}
        loadingLabel="Encerrando..."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      />
    </section>
  );
}
