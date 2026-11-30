'use client';

import { ServeInlinePanel } from './ServeInlinePanel';
import { DoublesFormationModal } from './DoublesFormationModal';
import type { DoublesFormation } from '@/core/scoring/types';
import type { WhereWinner } from './usePointAnnotationFlow';

interface ServeInlineRowProps {
  action: 'ace' | 'out' | 'net';
  step: 'first' | 'second';
  disabled: boolean;
  onConfirm: (effect?: string, direction?: string) => void;
  onCancel: () => void;
}

/** Painel de saída (ace, bola fora, na rede) aberto sob a barra de anotação. */
export function ServeInlineRow({ action, step, disabled, onConfirm, onCancel }: ServeInlineRowProps) {
  return (
    <div className="w-full px-[13px] animate-[fadeInSlideUp_0.2s_ease-out]">
      <div className="grid grid-cols-5 gap-1.5 w-full">
        <div className={`col-span-4 ${action === 'ace' ? 'col-start-1' : 'col-start-2'}`}>
          <ServeInlinePanel action={action} step={step} disabled={disabled} onConfirm={onConfirm} onCancel={onCancel} />
        </div>
      </div>
    </div>
  );
}

interface DoublesFormationRowProps {
  doublesFormation: DoublesFormation | null;
  whereWinner: WhereWinner | null;
  onSelect: (formation: DoublesFormation) => void;
  onCancel: () => void;
}

/** Seleção de formação de duplas exibida no lugar das barras no primeiro ponto. */
export function DoublesFormationRow({ doublesFormation, whereWinner, onSelect, onCancel }: DoublesFormationRowProps) {
  return (
    <div className="w-full px-2 sm:px-3 animate-[fadeInSlideUp_0.2s_ease-out]">
      <div className="grid grid-cols-[0.65fr_1.35fr_1fr_1fr_1fr] landscape:max-[479px]:grid-cols-3 gap-1 sm:gap-1.5 w-full">
        <div className="col-start-3 col-span-3 landscape:max-[479px]:col-span-3">
          <DoublesFormationModal
            isOpen={true}
            selected={doublesFormation}
            onSelect={onSelect}
            onCancel={onCancel}
            whereWinner={whereWinner}
          />
        </div>
      </div>
    </div>
  );
}
