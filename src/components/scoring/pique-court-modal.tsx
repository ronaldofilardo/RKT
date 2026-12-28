'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CourtZone } from '@/core/scoring/rally.types';
import { CourtClickPicker } from './CourtClickPicker';
import { PiqueCourtActions } from './pique-court-actions';
import { PiqueCourtHeader } from './pique-court-header';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

export interface PiqueCourtModalProps {
  isOpen: boolean;
  courtType: string | null;
  initialSide: CourtZone['side'];
  actionLabel?: string;
  serverName?: string;
  receiverName?: string;
  allowInvertSide?: boolean;
  disabled?: boolean;
  onRegister: (zone: CourtZone) => void;
  onCancel: () => void;
}

/** Popup da quadra para marcação do pique da bola. */
export function PiqueCourtModal({
  isOpen, courtType, initialSide, actionLabel, serverName, receiverName,
  allowInvertSide = true, disabled = false, onRegister, onCancel,
}: PiqueCourtModalProps) {
  const [mounted, setMounted] = useState(false);
  const [zone, setZone] = useState<CourtZone | null>(null);
  const [side, setSide] = useState<CourtZone['side']>(initialSide);
  const dismiss = useDismissConfirm({ onClose: onCancel, isBusy: disabled });
  const { isConfirmOpen, requestDismiss } = dismiss;

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (isOpen) { setZone(null); setSide(initialSide); } }, [isOpen, initialSide]);
  useEffect(() => {
    if (!mounted || !isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isConfirmOpen) { event.preventDefault(); requestDismiss(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, isOpen, isConfirmOpen, requestDismiss]);

  if (!mounted || !isOpen) return null;

  const roleLabel = side === 'receiver' ? 'recebedor' : 'sacador';
  const activeName = side === 'receiver' ? receiverName : serverName;
  const sideBadge = activeName ? `${activeName} · ${roleLabel}` : `Metade ${roleLabel}`;
  const invertSide = () => {
    if (!allowInvertSide) return;
    setSide((prev) => (prev === 'server' ? 'receiver' : 'server'));
    setZone(null);
  };

  return createPortal(
    <div className="fixed inset-0 z-[2100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        role="button" tabIndex={-1} aria-label="Fechar popup de quique"
        onClick={dismiss.requestDismiss}
        onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') dismiss.requestDismiss(); }}
      />
      <div
        role="dialog" aria-modal="true" aria-label="Marcar quique da bola"
        className="relative bg-telemetry-card border border-white/15 rounded-2xl shadow-2xl max-w-xs w-full p-4 flex flex-col gap-3 items-center animate-[fadeInSlideUp_0.2s_ease-out]"
      >
        <PiqueCourtHeader side={side} serverName={serverName} receiverName={receiverName} onClose={requestDismiss} />
        <CourtClickPicker courtType={courtType} side={side} selected={zone} onChange={setZone} sideBadge={sideBadge} />
        <PiqueCourtActions
          disabled={disabled} hasZone={Boolean(zone)} actionLabel={actionLabel} allowInvertSide={allowInvertSide}
          onRegister={() => { if (zone) onRegister(zone); }} onInvertSide={invertSide} onClear={() => setZone(null)}
        />
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} zIndexClass="z-[2200]" onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>,
    document.body,
  );
}
