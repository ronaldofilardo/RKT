'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';

export interface DependentHandoffTarget {
  linkId: string;
  playerId: string;
  name: string;
  hasClub: boolean;
}

interface GuardianHandoffModalProps {
  open: boolean;
  dependents: DependentHandoffTarget[];
  onClose: () => void;
  onAllResolved: () => void;
}

export function GuardianHandoffModal({ open, dependents, onClose, onAllResolved }: GuardianHandoffModalProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;
  const remaining = dependents.filter((d) => !resolvedIds.includes(d.linkId));

  const submit = async (linkId: string, mode: 'TRANSFER' | 'RELEASE_WITHOUT_GUARDIAN') => {
    setBusyId(linkId);
    setError(null);
    try {
      const res = await fetch('/api/guardians/me/closure-handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkId, mode, successorName: name || undefined, successorContact: contact || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erro ao processar tutela.');
      if (data.inviteUrl) setInviteUrl(`${window.location.origin}${data.inviteUrl}`);
      const next = [...resolvedIds, linkId];
      setResolvedIds(next);
      if (next.length >= dependents.length && !data.inviteUrl) onAllResolved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar tutela.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Dependentes menores" subtitle="Transferir tutela antes de encerrar conta" size="md">
      <div className="space-y-4">
        <p className="text-xs text-telemetry-text-muted">
          O menor não é penalizado. Até um novo responsável assumir a tutela, o acesso dele fica pausado e a academia/treinador é avisado.
        </p>
        {error && <p role="alert" className="text-xs text-telemetry-error bg-telemetry-error/10 border border-telemetry-error/30 rounded-lg p-2.5">{error}</p>}
        {inviteUrl && (
          <div className="rounded-lg border border-telemetry-volt/40 bg-telemetry-elevated p-3 space-y-1">
            <p className="text-xs font-semibold text-telemetry-volt">Link gerado (válido por 7 dias):</p>
            <input readOnly value={inviteUrl} className="w-full min-h-[44px] rounded bg-telemetry-base px-3 py-2 text-base sm:text-xs" />
          </div>
        )}
        {remaining.map((dep) => (
          <div key={dep.linkId} className="rounded-xl border border-telemetry-border/15 p-3 space-y-2.5">
            <p className="text-sm font-semibold">{dep.name}</p>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do novo responsável (opcional)" className="w-full min-h-[44px] rounded-lg border border-telemetry-border/20 bg-telemetry-elevated px-3 py-2.5 text-base sm:text-sm" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="E-mail ou telefone (opcional)" className="w-full min-h-[44px] rounded-lg border border-telemetry-border/20 bg-telemetry-elevated px-3 py-2.5 text-base sm:text-sm" />
            <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-2 sm:justify-end">
              <button type="button" disabled={busyId === dep.linkId} onClick={() => submit(dep.linkId, 'RELEASE_WITHOUT_GUARDIAN')} className="w-full sm:w-auto min-h-[44px] rounded-lg border border-telemetry-error/40 px-3 py-2 text-xs font-semibold text-telemetry-error hover:bg-telemetry-error/10">
                Cancelar mesmo sem responsável
              </button>
              <button type="button" disabled={busyId === dep.linkId} onClick={() => submit(dep.linkId, 'TRANSFER')} className="w-full sm:w-auto min-h-[44px] rounded-lg bg-telemetry-blue hover:opacity-90 px-3 py-2 text-xs font-semibold text-white">
                Gerar link para novo responsável
              </button>
            </div>
          </div>
        ))}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[44px] text-xs text-telemetry-text-muted hover:text-telemetry-text-primary px-3 py-2">Fechar</button>
          {remaining.length === 0 && (
            <button type="button" onClick={onAllResolved} className="min-h-[44px] rounded-lg bg-telemetry-error hover:opacity-90 px-3.5 py-2 text-xs font-semibold text-white">
              Prosseguir com encerramento
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
