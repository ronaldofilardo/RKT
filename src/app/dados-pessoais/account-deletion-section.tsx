'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import { RequestUnlinkButton } from '@/components/account/request-unlink-button';
import { GuardianHandoffModal, type DependentHandoffTarget } from '@/app/responsavel/guardian-handoff-modal';

interface ClubLinkOption {
  targetType: 'ATHLETE' | 'COACH';
  ctId: string;
  ctName: string;
  playerId?: string;
  membershipId?: string;
}

interface AccountDeletionSectionProps {
  userId: string | null;
  minor?: boolean;
  clubOnly?: boolean;
}

/** Seção de encerramento self-service com carência de 7 dias, desvinculação e handoff de dependentes. */
export function AccountDeletionSection({ userId, minor = false, clubOnly = false }: AccountDeletionSectionProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [handoffDeps, setHandoffDeps] = useState<DependentHandoffTarget[]>([]);
  const [clubLinks, setClubLinks] = useState<ClubLinkOption[]>([]);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clubOnly || minor || !userId) return;
    void fetch(`/api/users/${encodeURIComponent(userId)}/closure-preflight`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (Array.isArray(data?.clubLinks)) setClubLinks(data.clubLinks); })
      .catch(() => null);
  }, [clubOnly, minor, userId]);

  if (minor || !userId) return null;

  const openFlow = async () => {
    setError(null);
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}/closure-preflight`).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (Array.isArray(data.dependents) && data.dependents.length > 0) {
      setHandoffDeps(data.dependents);
      setHandoffOpen(true);
      return;
    }
    if (res && res.ok && data.canRequest === false && data.blockMessage) { setError(data.blockMessage); return; }
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(userId)}/closure-request`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erro ao agendar encerramento.');
      setConfirmOpen(false);
      if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') window.location.replace('/login?exit=1');
      else router.push('/login?exit=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao encerrar conta.');
    } finally { setSubmitting(false); }
  };

  return (
    <section className="rounded-xl border border-telemetry-error/30 bg-telemetry-card p-4 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-telemetry-error">Encerramento de Conta</h2>
        <p className="text-xs text-telemetry-text-muted mt-1">
          {clubOnly
            ? 'Contas vinculadas somente a academia devem solicitar desvinculação ao gestor antes do encerramento.'
            : 'Ao solicitar o encerramento, você tem 7 dias de carência para cancelar. Após esse prazo, seus dados civis são anonimizados e o histórico de terceiros é preservado.'}
        </p>
      </div>
      {error && <p className="text-xs text-telemetry-error">{error}</p>}
      {clubOnly ? (
        <div className="space-y-2">
          {clubLinks.map((link) => (
            <div key={`${link.targetType}-${link.ctId}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-telemetry-border/20 p-2.5">
              <span className="text-xs font-medium text-telemetry-text-primary">{link.ctName}</span>
              <RequestUnlinkButton ctId={link.ctId} targetType={link.targetType} playerId={link.playerId} membershipId={link.membershipId} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex justify-end">
          <button type="button" onClick={openFlow} className="rounded-lg border border-telemetry-error/40 bg-telemetry-error/10 px-4 py-1.5 text-xs font-semibold text-telemetry-error hover:bg-telemetry-error/20 transition-colors">
            Encerrar minha conta
          </button>
        </div>
      )}
      <GuardianHandoffModal open={handoffOpen} dependents={handoffDeps} onClose={() => setHandoffOpen(false)} onAllResolved={() => { setHandoffOpen(false); setConfirmOpen(true); }} />
      <ConfirmAlertDialog open={confirmOpen} title="Agendar encerramento da conta?" description="Sua assinatura (se houver) será cancelada e sua conta entrará em carência de 7 dias para arrependimento. Após esse prazo, os dados civis serão anonimizados." confirmLabel="Confirmar encerramento" variant="danger" loading={submitting} loadingLabel="Agendando..." onCancel={() => setConfirmOpen(false)} onConfirm={handleConfirm} />
    </section>
  );
}
