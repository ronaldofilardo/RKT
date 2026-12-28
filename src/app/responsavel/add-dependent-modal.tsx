'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { ConviteConsentBoxes } from './convite/[token]/convite-consent-boxes';
import { AddDependentFields } from './add-dependent-fields';
import { createGuardianDependent } from './guardian-actions.api';

interface AddDependentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (playerId: string) => void;
}

/** Modal para responsável já autenticado adicionar novo dependente com consentimento ECA próprio. */
export function AddDependentModal({ open, onClose, onCreated }: AddDependentModalProps) {
  const [minorName, setMinorName] = useState('');
  const [minorBirthDate, setMinorBirthDate] = useState('');
  const [minorCpf, setMinorCpf] = useState('');
  const [relationship, setRelationship] = useState<'PAI' | 'MAE' | 'TUTOR_LEGAL'>('PAI');
  const [dataConsent, setDataConsent] = useState(false);
  const [broadcastConsent, setBroadcastConsent] = useState(false);
  const [statsConsent, setStatsConsent] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const purposes = ['DATA', broadcastConsent && 'BROADCAST', statsConsent && 'STATS'].filter(Boolean) as string[];
      const result = await createGuardianDependent({
        minorName, minorBirthDate, minorCpf: minorCpf || undefined,
        relationship, purposes, declaration, termsVersion: '2.0',
      });
      if (!result.ok) { setError(result.message); return; }
      setMinorName(''); setMinorBirthDate(''); setMinorCpf('');
      setDataConsent(false); setBroadcastConsent(false); setStatsConsent(false); setDeclaration(false);
      onCreated(result.playerId);
    } catch {
      setError('Erro de conexão ao cadastrar dependente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { if (!submitting) onClose(); }}
      closeOnEscape={!submitting}
      closeOnBackdrop={!submitting}
      showCloseButton={!submitting}
      title="Adicionar Dependente (ECA Digital)"
      subtitle="Cada menor possui termo de consentimento e vínculo independentes."
      size="lg"
    >
      <div className="space-y-4">
        {error && <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <AddDependentFields
            minorName={minorName} setMinorName={setMinorName}
            minorBirthDate={minorBirthDate} setMinorBirthDate={setMinorBirthDate}
            minorCpf={minorCpf} setMinorCpf={setMinorCpf}
            relationship={relationship} setRelationship={setRelationship}
          />
          <ConviteConsentBoxes
            dataConsent={dataConsent} setDataConsent={setDataConsent}
            broadcastConsent={broadcastConsent} setBroadcastConsent={setBroadcastConsent}
            statsConsent={statsConsent} setStatsConsent={setStatsConsent}
            declaration={declaration} setDeclaration={setDeclaration}
          />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={submitting} className="px-4 py-2 rounded-xl border border-telemetry-border/30 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Cancelar</button>
            <button type="submit" disabled={submitting || !dataConsent || !declaration || !minorName || !minorBirthDate} aria-busy={submitting} className="px-4 py-2 rounded-xl bg-telemetry-blue hover:opacity-90 text-white text-xs font-semibold disabled:opacity-50">
              {submitting ? 'Salvando...' : 'Salvar Dependente'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
