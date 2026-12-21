'use client';

import { Fragment } from 'react';
import type { TrainingCenter } from './types';
import { ClubeClosureSubrow } from './clube-closure-subrow';

interface ClubesSectionRowProps {
  club: TrainingCenter;
  onSuspend: (ctId: string) => void;
  onReactivate: (ctId: string) => void;
  onEditClub: (ct: TrainingCenter) => void;
  onConfirmClosure: (ct: TrainingCenter) => void;
  onRejectClosure: (ct: TrainingCenter) => void;
}

export function ClubesSectionRow({
  club: ct, onSuspend, onReactivate, onEditClub, onConfirmClosure, onRejectClosure,
}: ClubesSectionRowProps) {
  const badgeClass =
    ct.closureStatus === 'PENDING' ? 'bg-amber-500/20 text-amber-300' :
    ct.closureStatus === 'APPROVED' ? 'bg-telemetry-error/20 text-telemetry-error' :
    ct.status === 'ACTIVE' ? 'bg-telemetry-volt/20 text-telemetry-volt' :
    'bg-telemetry-error/20 text-telemetry-error';
  const badgeLabel =
    ct.closureStatus === 'PENDING' ? 'Encerrando' :
    ct.closureStatus === 'APPROVED' ? 'Encerrada' :
    ct.status === 'ACTIVE' ? 'Ativo' : 'Bloqueado';

  return (
    <Fragment>
      <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/30 transition-colors">
        <td className="px-3 py-3 text-sm text-telemetry-text-primary font-medium">{ct.name}</td>
        <td className="px-3 py-3 text-sm text-telemetry-text-muted font-sans tabular-nums text-xs">{ct.cnpj || '-'}</td>
        <td className="px-3 py-3 text-sm text-telemetry-text-muted">{ct.legalName || '-'}</td>
        <td className="px-3 py-3 text-sm">
          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badgeClass}`}>{badgeLabel}</span>
        </td>
        <td className="px-3 py-3 text-sm text-right whitespace-nowrap">
          {ct.closureStatus === 'PENDING' ? (
            <>
              <button onClick={() => onConfirmClosure(ct)} className="text-xs text-telemetry-error hover:underline mr-3 font-semibold">Confirmar</button>
              <button onClick={() => onRejectClosure(ct)} className="text-xs text-amber-300 hover:underline mr-3 font-semibold">Recusar</button>
            </>
          ) : (
            <>
              {ct.status === 'ACTIVE' && <button onClick={() => onSuspend(ct.id)} className="text-xs text-telemetry-error hover:underline mr-3 font-medium">Bloquear</button>}
              {ct.status === 'SUSPENDED' && ct.closureStatus !== 'APPROVED' && <button onClick={() => onReactivate(ct.id)} className="text-xs text-telemetry-volt hover:underline mr-3 font-semibold">Desbloquear</button>}
            </>
          )}
          <button onClick={() => onEditClub(ct)} className="text-xs text-telemetry-blue hover:underline font-medium">Editar</button>
        </td>
      </tr>
      <ClubeClosureSubrow club={ct} />
    </Fragment>
  );
}
