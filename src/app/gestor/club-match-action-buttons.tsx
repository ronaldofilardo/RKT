'use client';

import { Fragment } from 'react';
import type { ClubMatchItem } from './types';

export interface ClubMatchActionButtonsProps {
  match: ClubMatchItem;
  isReadOnly?: boolean;
  hasDesignated: boolean;
  isCreator: boolean;
  isManager: boolean;
  canAnnotate?: boolean;
  isAnnotateInProgress?: boolean;
  canFinish?: boolean;
  onOpenDeleteRequest?: () => void;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onFinish?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

/** Botões de ação da célula: designar, anotar, finalizar, editar e excluir a partida. */
export function ClubMatchActionButtons({
  match: m, isReadOnly = false, hasDesignated, isCreator, isManager, canAnnotate, isAnnotateInProgress, canFinish,
  onOpenDeleteRequest, onAssign, onAnnotate, onFinish, onDelete, onEditInfo,
}: ClubMatchActionButtonsProps) {
  const isUnfinished = m.state !== 'FINISHED' && m.state !== 'CANCELLED';
  const allowAnnotate = canAnnotate ?? isUnfinished;
  const continuing = isAnnotateInProgress ?? (m.state === 'IN_PROGRESS');
  if (isReadOnly) {
    return isUnfinished ? (
      <span
        title="Partida congelada — clube em modo consulta"
        className="inline-flex items-center px-2 py-1 bg-telemetry-elevated/60 border border-white/10 text-telemetry-text-muted text-xs font-medium rounded-lg"
      >
        Congelada
      </span>
    ) : null;
  }
  return (
    <Fragment>
      {onAssign && (isManager || !m.sourceMatchId) && (
        <button
          type="button" onClick={() => onAssign(m)}
          title={hasDesignated ? 'Alterar treinadores designados' : 'Designar treinadores'}
          className="inline-flex items-center px-2 py-1 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary text-xs font-medium rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
        >
          {hasDesignated ? 'Alterar' : 'Indicar'}
        </button>
      )}
      {onAnnotate && (isManager || isCreator) && allowAnnotate && (
        <button
          type="button" onClick={() => onAnnotate(m)} title={continuing ? 'Continuar anotação' : 'Anotar partida'}
          className="inline-flex items-center px-2 py-1 bg-telemetry-volt/20 border border-telemetry-volt/40 text-telemetry-volt hover:bg-telemetry-volt/30 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          {continuing ? 'Continuar' : 'Anotar'}
        </button>
      )}
      {onFinish && canFinish && (
        <button
          type="button" onClick={() => onFinish(m)} title="Finalizar partida e encerrar anotadores indicados"
          className="inline-flex items-center px-2 py-1 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Finalizar
        </button>
      )}
      {onEditInfo && (
        <button
          type="button" onClick={() => onEditInfo(m)} title="Editar informações da partida" aria-label="Editar informações da partida"
          className="inline-flex items-center justify-center px-2 py-1 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary text-xs rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
        >
          ✏️
        </button>
      )}
      {/* G1b: Gestor pode excluir qualquer partida do clube; Treinador pode solicitar exclusão */}
      {isManager && onDelete && (
        <button
          type="button" onClick={() => onDelete(m)} title="Excluir partida" aria-label="Excluir partida"
          className="inline-flex items-center justify-center px-2 py-1 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs rounded-lg hover:bg-telemetry-alert/20 transition-colors cursor-pointer"
        >
          🗑️
        </button>
      )}
      {!isManager && isCreator && onOpenDeleteRequest && (
        <button
          type="button"
          onClick={onOpenDeleteRequest}
          title="Solicitar exclusão da partida"
          aria-label="Solicitar exclusão da partida"
          className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs sm:text-sm font-medium rounded-lg hover:bg-telemetry-alert/20 transition-colors shadow-sm cursor-pointer"
        >
          Solicitar Exclusão
        </button>
      )}
    </Fragment>
  );
}
