'use client';

import { useState } from 'react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Transferir tutela antes de encerrar conta">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-telemetry-card p-5 space-y-4">
        <h3 className="text-base font-bold text-telemetry-text-primary">Dependentes menores</h3>
        <p className="text-xs text-telemetry-text-muted">
          O menor não é penalizado. Até um novo responsável assumir a tutela, o acesso dele fica pausado e a academia/treinador é avisado.
        </p>
        {error && <p className="text-xs text-telemetry-error">{error}</p>}
        {inviteUrl && (
          <div className="rounded-lg border border-telemetry-volt/40 bg-telemetry-elevated p-3 space-y-1">
            <p className="text-xs font-semibold text-telemetry-volt">Link gerado (válido por 7 dias):</p>
            <input readOnly value={inviteUrl} className="w-full rounded bg-telemetry-base px-2 py-1 text-xs" />
          </div>
        )}
        {remaining.map((dep) => (
          <div key={dep.linkId} className="rounded-xl border border-white/10 p-3 space-y-2">
            <p className="text-sm font-semibold">{dep.name}</p>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do novo responsável (opcional)" className="w-full rounded-lg border border-white/10 bg-telemetry-elevated px-3 py-1.5 text-xs" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="E-mail ou telefone (opcional)" className="w-full rounded-lg border border-white/10 bg-telemetry-elevated px-3 py-1.5 text-xs" />
            <div className="flex flex-wrap gap-2 justify-end">
              <button type="button" disabled={busyId === dep.linkId} onClick={() => submit(dep.linkId, 'RELEASE_WITHOUT_GUARDIAN')} className="rounded-lg border border-telemetry-error/40 px-3 py-1 text-xs font-semibold text-telemetry-error">
                Cancelar mesmo sem responsável
              </button>
              <button type="button" disabled={busyId === dep.linkId} onClick={() => submit(dep.linkId, 'TRANSFER')} className="rounded-lg bg-telemetry-blue px-3 py-1 text-xs font-semibold text-white">
                Gerar link para novo responsável
              </button>
            </div>
          </div>
        ))}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="text-xs text-telemetry-text-muted px-3 py-1.5">Fechar</button>
          {remaining.length === 0 && (
            <button type="button" onClick={onAllResolved} className="rounded-lg bg-telemetry-error px-3 py-1.5 text-xs font-semibold text-white">
              Prosseguir com encerramento
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
