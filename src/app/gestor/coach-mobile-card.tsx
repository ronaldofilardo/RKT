'use client';

import type { CoachItem } from './types';
import { LinkIcon } from '@/components/athlete/athlete-row-icons';

interface CoachMobileCardProps {
  coach: CoachItem;
  selected: boolean;
  toggling?: boolean;
  onSelect: (checked: boolean) => void;
  onEdit: () => void;
  onGenerateLink: () => void;
  onToggleCanInsertAthletes: (checked: boolean) => void;
  onToggleActive?: () => void;
  onDelete?: () => void;
}

export function CoachMobileCard({
  coach: c, selected, toggling = false, onSelect, onEdit, onGenerateLink,
  onToggleCanInsertAthletes, onToggleActive, onDelete,
}: CoachMobileCardProps) {
  const formattedCpf = c.user.cpf ? c.user.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '-';
  const isSuspended = c.status === 'SUSPENDED';
  const badgeClass = isSuspended
    ? 'bg-telemetry-text-muted/20 text-telemetry-text-muted'
    : c.user.mustChangePassword ? 'bg-telemetry-alert/20 text-telemetry-alert' : 'bg-telemetry-volt/20 text-telemetry-volt';
  const badgeLabel = isSuspended ? 'Inativo' : c.user.mustChangePassword ? 'Senha pendente' : 'Ativo';

  return (
    <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <input
            id={`treinador-mobile-select-${c.user.id}`} name={`treinador-mobile-select-${c.user.id}`}
            type="checkbox" aria-label={`Selecionar ${c.user.name}`} checked={selected}
            onChange={(e) => onSelect(e.target.checked)}
            className="mt-1 w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded shrink-0"
          />
          <div className="min-w-0">
            <p className="font-semibold text-sm text-telemetry-text-primary truncate">{c.user.name}</p>
            <p className="text-xs text-telemetry-text-muted font-sans tabular-nums">{formattedCpf}</p>
            <p className="text-xs text-telemetry-text-muted truncate">{c.user.email}</p>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded text-xs font-semibold shrink-0 ${badgeClass}`}>{badgeLabel}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-telemetry-border/10">
        <label className="flex items-center gap-1.5 cursor-pointer text-xs text-telemetry-text-primary">
          <input
            id={`treinador-mobile-insert-${c.user.id}`} name={`treinador-mobile-insert-${c.user.id}`}
            type="checkbox" checked={c.canInsertAthletes} onChange={(e) => onToggleCanInsertAthletes(e.target.checked)}
            className="w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded"
            aria-label={`Permitir cadastro de atletas para ${c.user.name}`}
          />
          <span>Inserir Atletas</span>
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onGenerateLink} className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-telemetry-elevated border border-telemetry-border/10 text-telemetry-text-primary text-xs font-medium rounded-lg hover:bg-telemetry-elevated/70 cursor-pointer">
            <LinkIcon /><span>Link</span>
          </button>
          <button type="button" onClick={onEdit} className="px-2.5 py-1.5 bg-telemetry-blue text-white text-xs font-medium rounded-lg hover:opacity-90 cursor-pointer">
            Editar
          </button>
          {onToggleActive && (
            <button
              type="button" onClick={onToggleActive} disabled={toggling} aria-busy={toggling}
              className={`px-2.5 py-1.5 border text-xs font-medium rounded-lg cursor-pointer disabled:opacity-50 ${
                isSuspended
                  ? 'bg-telemetry-volt/15 border-telemetry-volt/35 text-telemetry-volt hover:bg-telemetry-volt/25'
                  : 'bg-telemetry-alert/15 border-telemetry-alert/35 text-telemetry-alert hover:bg-telemetry-alert/25'
              }`}
            >
              {toggling ? 'Salvando...' : isSuspended ? 'Reativar' : 'Inativar'}
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={onDelete} className="px-2.5 py-1.5 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs font-medium rounded-lg hover:bg-telemetry-alert/20 cursor-pointer">
              Excluir
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
