'use client';

import { useCallback, useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { LEGAL_DOCUMENTS } from '@/core/legal/legal-documents';
import { useLegalGate } from '@/app/components/use-legal-gate';
import { acceptClubContractA1, fetchGestorClubName } from './club-a1-contract.api';

interface ClubA1ContractAcceptanceProps {
  ctId: string | null;
}

const noop = () => undefined;

/** Modal bloqueante de aceite qualificado do Contrato A.1 exigido ao Gestor antes de operar o painel. */
export function ClubA1ContractAcceptance({ ctId }: ClubA1ContractAcceptanceProps) {
  const { needsAcceptance, markAccepted } = useLegalGate(ctId ? 'A1_CLUBE_v1' : null, ctId);
  const [clubName, setClubName] = useState<string | null>(null);
  const [clubError, setClubError] = useState<string | null>(null);
  const [typedName, setTypedName] = useState('');
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadClubName = useCallback(() => {
    setClubError(null);
    void fetchGestorClubName()
      .then((name) => {
        if (!name) setClubError('Não foi possível obter o nome do clube.');
        setClubName(name);
      })
      .catch(() => setClubError('Falha ao carregar o nome do clube. Tente novamente.'));
  }, []);

  useEffect(() => {
    if (needsAcceptance) loadClubName();
  }, [needsAcceptance, loadClubName]);

  if (!needsAcceptance) return null;

  const doc = LEGAL_DOCUMENTS.A1_CLUBE_v1;
  const nameMatches = Boolean(clubName) && typedName.trim().toLowerCase() === clubName!.toLowerCase();
  const canSubmit = checked && nameMatches && !submitting;

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const accepted = await acceptClubContractA1({ documentKey: doc.key, documentVersion: doc.version, ctId });
      if (accepted) markAccepted(doc.version);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar aceite');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={noop} size="xl-form" showCloseButton={false} closeOnBackdrop={false} closeOnEscape={false} ariaLabelledBy="a1-modal-title" panelClassName="p-6 overflow-y-auto space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-telemetry-blue-light font-semibold">Aceite Qualificado · Versão {doc.version}</p>
        <h2 id="a1-modal-title" className="text-lg font-bold mt-1">{doc.title}</h2>
      </div>
      <div className="max-h-56 overflow-y-auto rounded-lg border border-telemetry-border/20 bg-telemetry-base/60 p-4 text-xs leading-relaxed text-telemetry-text-muted whitespace-pre-line">
        {doc.body}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="a1-confirm-club-name" className="text-xs font-medium text-telemetry-text-muted block">
          Digite o nome do clube (<strong className="text-telemetry-text-primary">{clubName ?? '...'}</strong>) para confirmar:
        </label>
        <input id="a1-confirm-club-name" type="text" value={typedName} onChange={(e) => setTypedName(e.target.value)} placeholder="Nome do clube" className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-xs text-telemetry-text-primary" />
        {clubError && (
          <div role="alert" className="flex items-center justify-between gap-2 text-xs text-telemetry-error dark:text-red-300">
            <span>{clubError}</span>
            <button type="button" onClick={loadClubName} className="underline font-semibold cursor-pointer shrink-0">Tentar novamente</button>
          </div>
        )}
      </div>
      <label className="flex items-start gap-2.5 text-xs text-telemetry-text-primary cursor-pointer">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 rounded border-telemetry-border/30" />
        <span>Li, compreendi e aceito integralmente o Contrato de Prestação de Serviços (A.1) em nome do clube.</span>
      </label>
      {error && <p role="alert" className="text-xs text-telemetry-error dark:text-red-300">{error}</p>}
      <button type="button" disabled={!canSubmit} aria-busy={submitting} onClick={handleConfirm} className="w-full rounded-lg bg-telemetry-blue py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40 cursor-pointer">
        {submitting ? 'Registrando aceite...' : 'Assinar e confirmar aceite'}
      </button>
    </Modal>
  );
}
