'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import type { ClubMatchItem } from './types';
import { TimelineIcon } from './timeline-icon';
import { opensLiveView } from './club-match-formatters';

interface ActionsCellProps {
  match: ClubMatchItem;
  hasDesignated: boolean;
  matchTitle: string;
  isCreator: boolean;
  isManager: boolean;
  openLive: boolean;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onRequestDelete?: (match: ClubMatchItem, reason?: string) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

export function ClubMatchActionsCell({
  match: m,
  hasDesignated,
  matchTitle,
  isCreator,
  isManager,
  openLive,
  floating,
  onAssign,
  onAnnotate,
  onDelete,
  onRequestDelete,
  onEditInfo,
}: ActionsCellProps) {
  const [showDeleteRequestModal, setShowDeleteRequestModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');

  const handleDeleteRequest = () => {
    if (onRequestDelete) {
      onRequestDelete(m, deleteReason || undefined);
    }
    setShowDeleteRequestModal(false);
    setDeleteReason('');
  };

  return (
    <Fragment>
      <td className="px-3 py-2.5 text-sm text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          {onAssign && !m.sourceMatchId && (
            <button
              type="button" onClick={() => onAssign(m)}
              title={hasDesignated ? 'Alterar treinadores designados' : 'Designar treinadores'}
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary text-xs sm:text-sm font-medium rounded-lg hover:bg-white/10 transition-colors shadow-sm cursor-pointer"
            >
              {hasDesignated ? 'Alterar' : 'Indicar'}
            </button>
          )}
          {onAnnotate && isCreator && (
            <button
              type="button" onClick={() => onAnnotate(m)} title={m.state === 'IN_PROGRESS' ? 'Continuar anotação' : 'Anotar partida'}
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-volt/20 border border-telemetry-volt/40 text-telemetry-volt hover:bg-telemetry-volt/30 text-xs sm:text-sm font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
            >
              {m.state === 'IN_PROGRESS' ? 'Continuar' : 'Anotar'}
            </button>
          )}
          {onEditInfo && (
            <button
              type="button" onClick={() => onEditInfo(m)} title="Editar informações da partida" aria-label="Editar informações da partida"
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary text-xs sm:text-sm font-medium rounded-lg hover:bg-white/10 transition-colors shadow-sm cursor-pointer"
            >
              <span>Info.</span>
            </button>
          )}
          {openLive ? (
            <button
              type="button" onClick={() => floating!.open(m.id, matchTitle)}
              title="Visualizar a partida"
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-blue text-white text-xs sm:text-sm font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm cursor-pointer"
            >
              Ver Partida
            </button>
          ) : (
            <Link
              href={opensLiveView(m.state) ? `/matches/acompanhar/${m.id}` : `/match/${m.id}/report`}
              title="Visualizar a partida"
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-blue text-white text-xs sm:text-sm font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm cursor-pointer"
            >
              {opensLiveView(m.state) ? 'Ver Partida' : 'Stats'}
            </Link>
          )}
          <Link
            href={`/match/${m.id}/report`} aria-label="Ver timeline" title="Ver timeline da partida"
            className="inline-flex items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 bg-telemetry-elevated border border-white/10 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-white/10 text-xs sm:text-sm rounded-lg transition-colors shadow-sm"
          >
            <TimelineIcon />
          </Link>
          {/* G1b: Gestor pode excluir qualquer partida do clube; Treinador pode solicitar exclusão */}
          {isManager && onDelete && (
            <button
              type="button" onClick={() => onDelete(m)} title="Excluir partida" aria-label="Excluir partida"
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs sm:text-sm font-medium rounded-lg hover:bg-telemetry-alert/20 transition-colors shadow-sm cursor-pointer"
            >
              Excluir
            </button>
          )}
          {!isManager && isCreator && onRequestDelete && (
            <button
              type="button"
              onClick={() => setShowDeleteRequestModal(true)}
              title="Solicitar exclusão da partida"
              aria-label="Solicitar exclusão da partida"
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs sm:text-sm font-medium rounded-lg hover:bg-telemetry-alert/20 transition-colors shadow-sm cursor-pointer"
            >
              Solicitar Exclusão
            </button>
          )}
        </div>
      </td>

      {showDeleteRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" role="button" tabIndex={0} aria-label="Fechar" onClick={() => setShowDeleteRequestModal(false)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setShowDeleteRequestModal(false); }} />
          <div className="relative bg-telemetry-card border border-white/10 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-telemetry-text-primary mb-2">Solicitar Exclusão da Partida</h3>
            <p className="text-sm text-telemetry-text-muted mb-4">
              A solicitação será enviada ao gestor do clube para aprovação. A justificativa é opcional.
            </p>
            <textarea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Justificativa (opcional)"
              rows={3}
              className="w-full px-3 py-2 bg-telemetry-elevated border border-white/10 rounded-lg text-telemetry-text-primary placeholder:text-telemetry-text-muted/50 focus:outline-none focus:border-telemetry-volt focus:ring-2 focus:ring-telemetry-volt/20 transition-colors mb-4"
              maxLength={500}
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteRequestModal(false)}
                className="flex-1 px-4 py-2 bg-telemetry-elevated border border-white/10 text-telemetry-text-primary font-medium rounded-lg hover:bg-white/5 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteRequest}
                className="flex-1 px-4 py-2 bg-telemetry-alert text-white font-medium rounded-lg hover:opacity-90 transition-colors"
              >
                Enviar Solicitação
              </button>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  );
}
