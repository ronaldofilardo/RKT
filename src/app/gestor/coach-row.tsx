'use client';

import type { CoachItem } from './types';
import { LinkIcon } from '@/components/athlete/athlete-row-icons';

interface CoachRowProps {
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

export function CoachRow({
  coach: c, selected, toggling = false, onSelect, onEdit, onGenerateLink,
  onToggleCanInsertAthletes, onToggleActive, onDelete,
}: CoachRowProps) {
  const formattedCpf = c.user.cpf ? c.user.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '-';
  const isSuspended = c.status === 'SUSPENDED';
  const badgeClass = isSuspended
    ? 'bg-telemetry-text-muted/20 text-telemetry-text-muted'
    : c.user.mustChangePassword ? 'bg-telemetry-alert/20 text-telemetry-alert' : 'bg-telemetry-volt/20 text-telemetry-volt';
  const badgeLabel = isSuspended ? 'Inativo' : c.user.mustChangePassword ? 'Senha pendente' : 'Ativo';

  return (
    <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/30 transition-colors">
      <td className="px-3 py-3 text-sm">
        <input
          id={`treinador-select-${c.user.id}`} type="checkbox" aria-label={`Selecionar ${c.user.name}`}
          checked={selected} onChange={(e) => onSelect(e.target.checked)}
          className="w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded"
        />
      </td>
      <td className="px-3 py-3 text-sm text-telemetry-text-primary font-medium">{c.user.name}</td>
      <td className="px-3 py-3 text-xs text-telemetry-text-muted/90 font-sans tabular-nums whitespace-nowrap">{formattedCpf}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-muted/90 whitespace-nowrap">{c.user.email}</td>
      <td className="px-3 py-3 text-sm text-telemetry-text-muted/90 tabular-nums">{new Date(c.user.createdAt).toLocaleDateString('pt-BR')}</td>
      <td className="px-3 py-3 text-sm">
        <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-xs font-semibold ${badgeClass}`}>{badgeLabel}</span>
      </td>
      <td className="px-3 py-3 text-sm text-center">
        <label className="flex items-center justify-center gap-1 cursor-pointer">
          <input
            id={`treinador-insert-${c.user.id}`} name={`treinador-insert-${c.user.id}`}
            type="checkbox" checked={c.canInsertAthletes} onChange={(e) => onToggleCanInsertAthletes(e.target.checked)}
            className="w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded"
            aria-label={`Permitir cadastro de atletas para ${c.user.name}`}
          />
          <span className="text-xs text-telemetry-text-primary font-medium">Inserir Atletas</span>
        </label>
      </td>
      <td className="px-3 py-3 text-sm whitespace-nowrap text-right">
        <div className="inline-flex items-center gap-1">
          <button type="button" onClick={onGenerateLink} title="Gerar link de redefinição de senha" className="inline-flex items-center gap-1 px-2.5 py-1 bg-telemetry-elevated border border-telemetry-border/10 text-telemetry-text-primary text-xs font-medium rounded-lg hover:bg-telemetry-elevated/70 transition-colors cursor-pointer">
            <LinkIcon /><span>Link</span>
          </button>
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 px-2.5 py-1 bg-telemetry-blue text-white text-xs font-medium rounded-lg hover:opacity-90 transition-colors cursor-pointer">
            Editar
          </button>
          {onToggleActive && (
            <button
              type="button" onClick={onToggleActive} disabled={toggling} aria-busy={toggling}
              className={`inline-flex items-center gap-1 px-2.5 py-1 border text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                isSuspended
                  ? 'bg-telemetry-volt/15 border-telemetry-volt/35 text-telemetry-volt hover:bg-telemetry-volt/25'
                  : 'bg-telemetry-alert/15 border-telemetry-alert/35 text-telemetry-alert hover:bg-telemetry-alert/25'
              }`}
            >
              {toggling ? 'Salvando...' : isSuspended ? 'Reativar' : 'Inativar'}
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={onDelete} title="Excluir treinador" className="inline-flex items-center gap-1 px-2.5 py-1 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-xs font-medium rounded-lg hover:bg-telemetry-alert/20 transition-colors cursor-pointer">
              Excluir
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
