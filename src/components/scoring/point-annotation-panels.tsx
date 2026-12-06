'use client';

import { ServeInlinePanel } from './ServeInlinePanel';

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
