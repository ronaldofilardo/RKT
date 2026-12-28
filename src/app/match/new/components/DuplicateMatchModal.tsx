'use client';

import { Modal } from '@/components/ui/modal';

interface DuplicateMatchModalProps {
  isOpen: boolean;
  existingMatch: {
    id: string;
    playerP1?: string;
    playerP2?: string;
    matchType?: 'SINGLES' | 'DOUBLES';
    scheduledAt?: Date | string | null;
    code?: string;
    templateId?: string;
  } | null;
  onGoToMatch: (id: string) => void;
  onForceCreate: () => void;
  onCancel: () => void;
}

export function DuplicateMatchModal({
  isOpen,
  existingMatch,
  onGoToMatch,
  onForceCreate,
  onCancel,
}: DuplicateMatchModalProps) {
  if (!isOpen || !existingMatch) return null;

  const isTemplateAvailable = existingMatch.code === 'TEMPLATE_AVAILABLE';
  const matchTypeLabel = existingMatch.matchType === 'DOUBLES' ? 'duplas' : 'simples';
  const scheduledAt = existingMatch.scheduledAt
    ? new Date(existingMatch.scheduledAt).toLocaleDateString('pt-BR')
    : 'data não informada';

  return (
    <Modal
      open={isOpen}
      onClose={onCancel}
      title={isTemplateAvailable ? 'Partida disponível para anotar' : 'Partida já existe'}
      size="sm"
    >
      <div className="text-center">
        <p className="text-sm text-telemetry-text-muted mb-2">
          Já existe {isTemplateAvailable ? 'um cartaz' : 'uma partida'} de <strong>{matchTypeLabel}</strong> entre{' '}
          <strong>{existingMatch.playerP1 ?? 'Jogador 1'}</strong> e{' '}
          <strong>{existingMatch.playerP2 ?? 'Jogador 2'}</strong>{' '}
          no mesmo dia ({scheduledAt}).
        </p>
        <details className="text-xs text-telemetry-text-muted mb-6 mt-2 cursor-pointer">
          <summary>Detalhes técnicos</summary>
          <span>ID: {existingMatch.id}</span>
        </details>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onGoToMatch(existingMatch.templateId ?? existingMatch.id)}
            className="w-full py-3 bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-xl transition-opacity active:scale-[0.99]"
          >
            {isTemplateAvailable ? 'Anotar minha versão' : 'Ver partida existente'}
          </button>
          <button
            type="button"
            onClick={onForceCreate}
            className="w-full py-3 bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary font-semibold rounded-xl hover:bg-telemetry-active transition-colors"
          >
            Criar nova mesmo assim
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 text-telemetry-text-muted text-sm hover:text-telemetry-text-primary transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </Modal>
  );
}
