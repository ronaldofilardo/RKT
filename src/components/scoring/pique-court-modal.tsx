'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CourtZone } from '@/core/scoring/rally.types';
import { CourtClickPicker } from './CourtClickPicker';

export interface PiqueCourtModalProps {
  isOpen: boolean;
  courtType: string | null;
  initialSide: CourtZone['side'];
  disabled?: boolean;
  onRegister: (zone: CourtZone) => void;
  onCancel: () => void;
}

const secBtn =
  'rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-[0.97] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed';

/**
 * Popup da quadra para marcação do pique da bola após a escolha do desfecho do ponto.
 */
export function PiqueCourtModal({
  isOpen, courtType, initialSide, disabled = false, onRegister, onCancel,
}: PiqueCourtModalProps) {
  const [mounted, setMounted] = useState(false);
  const [zone, setZone] = useState<CourtZone | null>(null);
  const [side, setSide] = useState<CourtZone['side']>(initialSide);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (!isOpen) return;
    setZone(null);
    setSide(initialSide);
  }, [isOpen, initialSide]);

  useEffect(() => {
    if (!mounted || !isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onCancel(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, isOpen, onCancel]);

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
        onClick={onCancel}
        onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') onCancel(); }}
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
        <div className="flex flex-col gap-2 w-full">
          <button
            type="button" disabled={disabled || !zone}
            onClick={() => { if (zone) onRegister(zone); }}
            className="w-full py-2.5 px-4 rounded-xl bg-telemetry-volt hover:opacity-90 text-black text-xs sm:text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_12px_rgba(var(--telemetry-volt)/0.35)]"
          >
            Registrar
          </button>
          <div className="grid grid-cols-2 gap-2 w-full">
            <button
              type="button" disabled={disabled} onClick={invertSide}
              className={`${secBtn} bg-white/[0.06] border-white/15 text-telemetry-text-primary`}
            >
              Inverter lado
            </button>
            <button
              type="button" disabled={disabled || !zone}
              onClick={() => { setSide(initialSide); setZone(null); }}
              className={`${secBtn} bg-transparent border-telemetry-alert/50 text-telemetry-alert`}
            >
              Limpar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
