'use client';

import { Fragment } from 'react';
import type { TrainingCenter, CtStatusFilter } from './types';
import { ClubeClosureSubrow } from './clube-closure-subrow';

interface ClubesSectionProps {
  clubs: TrainingCenter[];
  filter: CtStatusFilter;
  onFilterChange: (filter: CtStatusFilter) => void;
  onSuspend: (ctId: string) => void;
  onReactivate: (ctId: string) => void;
  onEditClub: (ct: TrainingCenter) => void;
  onConfirmClosure: (ct: TrainingCenter) => void;
  onRejectClosure: (ct: TrainingCenter) => void;
}

export function ClubesSection({
  clubs, filter, onFilterChange, onSuspend, onReactivate, onEditClub, onConfirmClosure, onRejectClosure,
}: ClubesSectionProps) {
  const filtered = clubs.filter((c) => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING_CLOSURE') return c.closureStatus === 'PENDING';
    return c.status === filter;
  });

  const statuses: Array<{ key: CtStatusFilter; label: string }> = [
    { key: 'ACTIVE', label: 'Ativos' },
    { key: 'SUSPENDED', label: 'Bloqueados' },
    { key: 'PENDING_CLOSURE', label: `Encerrando (${clubs.filter((c) => c.closureStatus === 'PENDING').length})` },
    { key: 'ALL', label: 'Todos' },
  ];

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-telemetry-text-primary">Gestão de Academias</h2>
          <p className="text-xs text-telemetry-text-muted">Bloqueio, reativação e edição cadastral de clubes</p>
        </div>
      </div>
      <div className="flex gap-2">
        {statuses.map((s) => (
          <button
            key={s.key}
            onClick={() => onFilterChange(s.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              filter === s.key
                ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold'
                : 'border-telemetry-border text-telemetry-text-muted hover:bg-telemetry-elevated hover:text-telemetry-text-primary'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left border-collapse">
          <thead>
            <tr className="border-b border-telemetry-border/40">
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Academia</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">CNPJ</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Razão Social</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Status</th>
              <th className="px-3 pb-4 pt-4 text-right text-sm font-medium text-telemetry-text-primary">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ct) => (
              <Fragment key={ct.id}>
                <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/30 transition-colors">
                  <td className="px-3 py-3 text-sm text-telemetry-text-primary font-medium">{ct.name}</td>
                  <td className="px-3 py-3 text-sm text-telemetry-text-muted font-sans tabular-nums text-xs">{ct.cnpj || '-'}</td>
                  <td className="px-3 py-3 text-sm text-telemetry-text-muted">{ct.legalName || '-'}</td>
                  <td className="px-3 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      ct.closureStatus === 'PENDING' ? 'bg-amber-500/20 text-amber-300' :
                      ct.closureStatus === 'APPROVED' ? 'bg-telemetry-error/20 text-telemetry-error' :
                      ct.status === 'ACTIVE' ? 'bg-telemetry-volt/20 text-telemetry-volt' :
                      'bg-telemetry-error/20 text-telemetry-error'
                    }`}>
                      {ct.closureStatus === 'PENDING' ? 'Encerrando' : ct.closureStatus === 'APPROVED' ? 'Encerrada' : ct.status === 'ACTIVE' ? 'Ativo' : 'Bloqueado'}
                    </span>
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
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-3 py-8 text-center text-telemetry-text-muted text-sm">Nenhum clube encontrado nesta categoria.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
