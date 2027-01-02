'use client';

import { useMemo } from 'react';
import { Modal } from '@/components/ui/modal';
import type { ClubMatchItem, CoachItem } from './types';
import { IndicarAnotadorCoachList } from './indicar-anotador-coach-list';
import { IndicarAnotadorGuardianList } from './indicar-anotador-guardian-list';
import { useIndicarAnotador } from './use-indicar-anotador';

export interface IndicarAnotadorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  match: ClubMatchItem | null;
  coaches: CoachItem[];
  onSuccess: () => void;
}

export function IndicarAnotadorModal({
  open,
  onOpenChange,
  match,
  coaches,
  onSuccess,
}: IndicarAnotadorModalProps) {
  const activeCoaches = useMemo(
    () => coaches.filter((c) => !c.status || c.status === 'ACTIVE'),
    [coaches],
  );
  const { selectedCoachIds, guardians, submitting, error, toggleCoach, handleConfirm } =
    useIndicarAnotador(open, match, activeCoaches, onOpenChange, onSuccess);

  if (!open || !match) return null;

  const isDoubles = match.matchType === 'DOUBLES' || Boolean(match.player1Partner || match.player2Partner);
  const p1Side = match.player1Partner
    ? `${match.player1?.name || 'Jogador 1'} / ${match.player1Partner.name}`
    : (match.player1?.name || 'Jogador 1');
  const p2Side = match.player2Partner
    ? `${match.player2?.name || 'Jogador 2'} / ${match.player2Partner.name}`
    : (match.player2?.name || 'Jogador 2');
  const matchTitle = `${isDoubles ? '[Duplas] ' : ''}${p1Side} × ${p2Side}`;

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title="Indicar Anotador do Clube" subtitle={matchTitle} size="md">
      <div className="space-y-5">
        {error && (
          <div role="alert" className="p-2.5 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs">
            {error}
          </div>
        )}

        <div className="p-3 rounded-lg bg-telemetry-elevated/80 border border-telemetry-border/15 space-y-1 text-xs">
          <div className="font-semibold text-telemetry-blue-light">
            Anotações e Timelines Independentes
          </div>
          <p className="text-telemetry-text-muted leading-relaxed">
            Cada anotador indicado terá sua própria timeline e contagem soberana da partida. As marcações não se misturam, permitindo que múltiplos anotadores registrem o jogo em paralelo ou iniciem em momentos distintos.
          </p>
        </div>

        <IndicarAnotadorCoachList
          coaches={activeCoaches}
          selectedCoachIds={selectedCoachIds}
          onToggleCoach={toggleCoach}
        />

        <IndicarAnotadorGuardianList
          guardians={guardians}
          selectedCoachIds={selectedCoachIds}
          onToggleCoach={toggleCoach}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-xs font-medium rounded-lg text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-telemetry-blue hover:opacity-90 text-white shadow-sm transition-opacity disabled:opacity-50"
          >
            {submitting ? 'Salvando...' : 'Confirmar Indicação'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
