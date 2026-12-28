'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CourtZone } from '@/core/scoring/rally.types';
import { CourtClickPicker } from './CourtClickPicker';
import { PiqueCourtActions } from './pique-court-actions';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

export interface PiqueCourtModalProps {
  isOpen: boolean;
  courtType: string | null;
  initialSide: CourtZone['side'];
  actionLabel?: string;
  disabled?: boolean;
  onRegister: (zone: CourtZone) => void;
  onCancel: () => void;
}

/**
 * Popup da quadra para marcação do pique da bola após a escolha do desfecho do ponto.
 */
export function PiqueCourtModal({
  isOpen, courtType, initialSide, actionLabel, disabled = false, onRegister, onCancel,
}: PiqueCourtModalProps) {
  const [mounted, setMounted] = useState(false);
  const [zone, setZone] = useState<CourtZone | null>(null);
  const [side, setSide] = useState<CourtZone['side']>(initialSide);
  const dismiss = useDismissConfirm({ onClose: onCancel, isBusy: disabled });
  const { isConfirmOpen, requestDismiss } = dismiss;

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (!isOpen) return;
    setZone(null);
    setSide(initialSide);
  }, [isOpen, initialSide]);

  useEffect(() => {
    if (!mounted || !isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isConfirmOpen) { event.preventDefault(); requestDismiss(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, isOpen, isConfirmOpen, requestDismiss]);

  if (!mounted || !isOpen) return null;

  const invertSide = () => {
    const next: CourtZone['side'] = side === 'server' ? 'receiver' : 'server';
    setSide(next);
    if (zone) setZone({ ...zone, side: next });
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
        <button
          type="button" aria-label="Fechar" onClick={onCancel}
          className="absolute top-3 right-3 h-7 w-7 rounded-lg border border-white/10 bg-white/[0.06] hover:bg-white/15 text-telemetry-text-muted hover:text-telemetry-text-primary flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
        >
          ✕
        </button>
        <div className="text-center">
          <h2 className="text-sm font-bold text-telemetry-text-primary">📍 Quique</h2>
          <p className="text-[11px] text-telemetry-text-muted">
            Lado: {side === 'receiver' ? 'recebedor' : 'sacador'}
          </p>
        </div>
        <CourtClickPicker courtType={courtType} side={side} selected={zone} onChange={setZone} />
        <PiqueCourtActions
          disabled={disabled}
          hasZone={Boolean(zone)}
          actionLabel={actionLabel}
          onRegister={() => { if (zone) onRegister(zone); }}
          onInvertSide={invertSide}
          onClear={() => { setSide(initialSide); setZone(null); }}
        />
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} zIndexClass="z-[2200]" onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>,
    document.body,
  );
}
