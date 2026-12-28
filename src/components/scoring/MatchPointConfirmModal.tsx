'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface MatchPointConfirmModalProps {
  winnerName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function MatchPointConfirmModal({ winnerName, onConfirm, onCancel }: MatchPointConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mounted, onCancel]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        role="button"
        tabIndex={-1}
        aria-label="Fechar modal"
        onClick={onCancel}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Enter') onCancel();
        }}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label="Confirmar Match Point"
        className="relative bg-telemetry-card border border-telemetry-volt/30 rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6 text-center animate-[fadeInSlideUp_0.2s_ease-out]"
      >
        <span className="text-3xl mb-2 block" aria-hidden="true">🏆</span>
        <h2 className="text-xl font-bold text-telemetry-text-primary mb-2">Ponto da Partida (Match Point)</h2>
        <p className="text-sm text-telemetry-text-muted mb-6">
          Confirmar o ponto da vitória para <strong className="text-telemetry-volt">{winnerName}</strong>? Após gravar o ponto final, a partida será encerrada.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 px-4 bg-telemetry-elevated hover:bg-telemetry-active border border-white/10 text-telemetry-text-primary font-semibold rounded-xl transition-all cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-3 px-4 bg-telemetry-volt hover:opacity-90 text-telemetry-base font-bold rounded-xl transition-all cursor-pointer shadow-[0_0_12px_rgba(var(--telemetry-volt)/0.4)]"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
