'use client';

import { useState } from 'react';
import type { TrainingCenter } from './types';

interface ClubeCardProps {
  club: TrainingCenter;
  gestoresCount: number;
  onOpenDrawer: (club: TrainingCenter) => void;
  onSuspend: (ctId: string) => Promise<void> | void;
  onReactivate: (ctId: string) => Promise<void> | void;
  onEditClub: (ct: TrainingCenter) => void;
  onConfirmClosure: (ct: TrainingCenter) => void;
  onRejectClosure: (ct: TrainingCenter) => void;
}

export function resolveClubBadge(ct: TrainingCenter): { label: string; className: string } {
  if (ct.closureStatus === 'PENDING') return { label: 'Encerrando', className: 'bg-telemetry-alert/20 text-telemetry-alert-light' };
  if (ct.closureStatus === 'APPROVED') return { label: 'Encerrada', className: 'bg-telemetry-error/20 text-telemetry-error' };
  if (ct.status === 'ACTIVE') return { label: 'Ativo', className: 'bg-telemetry-volt/20 text-telemetry-volt' };
  return { label: 'Bloqueado', className: 'bg-telemetry-error/20 text-telemetry-error' };
}

export function ClubeCard({
  club: ct, gestoresCount, onOpenDrawer,
  onSuspend, onReactivate, onEditClub, onConfirmClosure, onRejectClosure,
}: ClubeCardProps) {
  const [pendingAction, setPendingAction] = useState<'suspend' | 'reactivate' | null>(null);
  const badge = resolveClubBadge(ct);
  const gestorLabel = gestoresCount === 1 ? '1 gestor' : `${gestoresCount} gestores`;
  const runAction = async (kind: 'suspend' | 'reactivate', fn: () => Promise<void> | void) => {
    if (pendingAction) return;
    setPendingAction(kind);
    try { await Promise.resolve(fn()); } finally { setPendingAction(null); }
  };

  return (
    <article className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 flex flex-col justify-between transition-colors hover:border-telemetry-blue/50">
      <button
        type="button"
        onClick={() => onOpenDrawer(ct)}
        aria-label={`Abrir detalhes de ${ct.name}`}
        className="w-full text-left p-4 space-y-2 rounded-t-xl hover:bg-telemetry-elevated/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-telemetry-text-primary leading-snug">{ct.name}</h3>
          <div className="flex items-center gap-1 shrink-0">
            {ct.billingExempt && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-purple/20 text-telemetry-purple border border-telemetry-purple/30">
                Isento
              </span>
            )}
            <span className={`px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${badge.className}`}>
              {badge.label}
            </span>
          </div>
        </div>
        <p className="text-xs text-telemetry-text-muted truncate">{ct.legalName || '-'}</p>
        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-telemetry-text-muted">
          <span className="font-sans tabular-nums">{ct.cnpj || '-'}</span>
          <span className="text-telemetry-blue font-medium">{gestorLabel} →</span>
        </div>
      </button>

      <div className="px-4 py-2.5 border-t border-telemetry-border/15 flex items-center justify-end gap-3 text-xs">
        {ct.closureStatus === 'PENDING' ? (
          <>
            <button type="button" onClick={() => onConfirmClosure(ct)} className="text-telemetry-error hover:underline font-semibold">Confirmar</button>
            <button type="button" onClick={() => onRejectClosure(ct)} className="text-telemetry-alert-light hover:underline font-semibold">Recusar</button>
          </>
        ) : (
          <>
            {ct.status === 'ACTIVE' && (
              <button type="button" disabled={pendingAction !== null} aria-busy={pendingAction === 'suspend' || undefined} onClick={() => void runAction('suspend', () => onSuspend(ct.id))} className="text-telemetry-error hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed">{pendingAction === 'suspend' ? 'Bloqueando...' : 'Bloquear'}</button>
            )}
            {ct.status === 'SUSPENDED' && ct.closureStatus !== 'APPROVED' && (
              <button type="button" disabled={pendingAction !== null} aria-busy={pendingAction === 'reactivate' || undefined} onClick={() => void runAction('reactivate', () => onReactivate(ct.id))} className="text-telemetry-volt hover:underline font-semibold disabled:opacity-50 disabled:cursor-not-allowed">{pendingAction === 'reactivate' ? 'Desbloqueando...' : 'Desbloquear'}</button>
            )}
          </>
        )}
        <button type="button" onClick={() => onEditClub(ct)} className="text-telemetry-blue hover:underline font-medium">Editar</button>
      </div>
    </article>
  );
}
