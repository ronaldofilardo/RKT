'use client';

import { useState } from 'react';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface SubscriptionCancelSectionProps {
  billingStatus: string | null;
  billingTarget: string | null;
  billingPlanId: string | null;
  minor?: boolean;
  clubOnly?: boolean;
  onCanceled?: () => void;
}

const CANCELLABLE_STATUSES = new Set(['ACTIVE', 'PAST_DUE']);

async function cancelPersonalSubscriptionRequest(): Promise<void> {
  const res = await fetch('/api/billing/subscription/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'VOLUNTARY_SELF_CANCEL' }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Não foi possível cancelar a assinatura.');
}

/** Cancelamento voluntário self-service de assinatura pessoal (PF). */
export function SubscriptionCancelSection({
  billingStatus, billingTarget, billingPlanId, minor = false, clubOnly = false, onCanceled,
}: SubscriptionCancelSectionProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canceled, setCanceled] = useState(false);

  if (minor || clubOnly || billingTarget === 'GESTOR_CT') return null;
  if (!billingStatus || !CANCELLABLE_STATUSES.has(billingStatus)) return null;

  const handleConfirm = async () => {
    setSubmitting(true); setError(null);
    try {
      await cancelPersonalSubscriptionRequest();
      setCanceled(true); setConfirmOpen(false); onCanceled?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cancelar assinatura.');
    } finally { setSubmitting(false); }
  };

  return (
    <section className="rounded-xl border border-telemetry-alert/30 bg-telemetry-card p-4 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-telemetry-text-primary">Assinatura</h2>
        <p className="text-xs text-telemetry-text-muted mt-1">
          {canceled
            ? 'Sua assinatura foi cancelada com sucesso.'
            : `Plano atual: ${billingPlanId ?? 'Ativo'}. Você pode cancelar a renovação automática a qualquer momento.`}
        </p>
      </div>
      {error && <p className="text-xs text-telemetry-error">{error}</p>}
      {!canceled && (
        <div className="flex justify-end">
          <button
            type="button" onClick={() => setConfirmOpen(true)}
            className="rounded-lg border border-telemetry-alert/40 bg-telemetry-alert/10 px-4 py-1.5 text-xs font-semibold text-telemetry-alert-light hover:bg-telemetry-alert/20 transition-colors"
          >
            Cancelar assinatura
          </button>
        </div>
      )}
      <ConfirmAlertDialog
        open={confirmOpen}
        title="Cancelar assinatura?"
        description="A renovação automática será interrompida imediatamente no gateway de pagamento. Seu histórico de partidas permanece preservado."
        confirmLabel="Confirmar cancelamento"
        variant="danger"
        loading={submitting}
        loadingLabel="Cancelando..."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      />
    </section>
  );
}
