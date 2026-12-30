'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { isMinor } from '@/core/access/age';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { ConviteConsentBoxes } from './convite/[token]/convite-consent-boxes';
import { AddDependentFields } from './add-dependent-fields';
import { AddDependentAdultFields } from './add-dependent-adult-fields';
import { createGuardianDependent } from './guardian-actions.api';

interface AddDependentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (playerId: string) => void;
}

export function AddDependentModal({ open, onClose, onCreated }: AddDependentModalProps) {
  const [minorName, setMinorName] = useState('');
  const [minorBirthDate, setMinorBirthDate] = useState('');
  const [minorCpf, setMinorCpf] = useState('');
  const [adultEmail, setAdultEmail] = useState('');
  const [relationship, setRelationship] = useState<'PAI' | 'MAE' | 'TUTOR_LEGAL'>('PAI');
  const [dataConsent, setDataConsent] = useState(false);
  const [broadcastConsent, setBroadcastConsent] = useState(false);
  const [statsConsent, setStatsConsent] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<{ token: string; expiresAt?: string; recipientName: string; playerId: string } | null>(null);

  if (!open && !createdLink) return null;
  const isAdultDate = Boolean(minorBirthDate) && !Number.isNaN(new Date(minorBirthDate).getTime()) && !isMinor(minorBirthDate);
  const canSubmit = isAdultDate
    ? Boolean(minorName && minorBirthDate && adultEmail.trim())
    : Boolean(minorName && minorBirthDate && dataConsent && declaration);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setSubmitting(true);
    try {
      const purposes = isAdultDate ? [] : ['DATA', broadcastConsent && 'BROADCAST', statsConsent && 'STATS'].filter(Boolean) as string[];
      const result = await createGuardianDependent({
        minorName, minorBirthDate, minorCpf: minorCpf || undefined,
        adultEmail: isAdultDate ? adultEmail.trim() : undefined,
        relationship, purposes, declaration: isAdultDate ? false : declaration, termsVersion: '2.0',
      });
      if (!result.ok) { setError(result.message); return; }
      setMinorName(''); setMinorBirthDate(''); setMinorCpf(''); setAdultEmail('');
      setDataConsent(false); setBroadcastConsent(false); setStatsConsent(false); setDeclaration(false);
      if (result.adultBeneficiary && result.firstAccessToken) {
        setCreatedLink({ token: result.firstAccessToken, expiresAt: result.expiresAt, recipientName: result.recipientName ?? minorName, playerId: result.playerId });
        return;
      }
      onCreated(result.playerId);
    } catch { setError('Erro de conexão ao cadastrar dependente.'); } finally { setSubmitting(false); }
  };

  if (createdLink) {
    return (
      <LinkCopyModal
        open title="Link de Primeiro Acesso (Beneficiário 18+)" recipientName={createdLink.recipientName}
        token={createdLink.token} expiresAt={createdLink.expiresAt}
        onOpenChange={(o) => { if (!o) { const id = createdLink.playerId; setCreatedLink(null); onCreated(id); } }}
      />
    );
  }

  return (
    <Modal open={open} onClose={() => { if (!submitting) onClose(); }} closeOnEscape={!submitting} closeOnBackdrop={!submitting} showCloseButton={!submitting} title="Adicionar Dependente / Beneficiário" subtitle="Menores (< 18) seguem tutela ECA Digital; maiores (18+) recebem link de acesso no Plano Família." size="lg">
      <div className="space-y-4">
        {error && <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <AddDependentFields minorName={minorName} setMinorName={setMinorName} minorBirthDate={minorBirthDate} setMinorBirthDate={setMinorBirthDate} minorCpf={minorCpf} setMinorCpf={setMinorCpf} relationship={relationship} setRelationship={setRelationship} />
          {isAdultDate ? (
            <AddDependentAdultFields adultEmail={adultEmail} setAdultEmail={setAdultEmail} />
          ) : (
            <ConviteConsentBoxes dataConsent={dataConsent} setDataConsent={setDataConsent} broadcastConsent={broadcastConsent} setBroadcastConsent={setBroadcastConsent} statsConsent={statsConsent} setStatsConsent={setStatsConsent} declaration={declaration} setDeclaration={setDeclaration} />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={submitting} className="px-4 py-2 rounded-xl border border-telemetry-border/30 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Cancelar</button>
            <button type="submit" disabled={submitting || !canSubmit} aria-busy={submitting} className="px-4 py-2 rounded-xl bg-telemetry-blue hover:opacity-90 text-white text-xs font-semibold disabled:opacity-50">
              {submitting ? 'Salvando...' : isAdultDate ? 'Cadastrar e Gerar Link' : 'Salvar Dependente'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
