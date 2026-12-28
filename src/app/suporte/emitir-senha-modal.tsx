'use client';

import { Modal } from '@/components/ui/modal';
import { useEmitirSenha } from './use-emitir-senha';
import { EmitirSenhaSearchStep } from './emitir-senha-step-search';
import { EmitirSenhaConfirmStep, EmitirSenhaDoneStep } from './emitir-senha-step-result';

interface EmitirSenhaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * F4 — Emissão de senha provisória por CPF ou e-mail.
 *
 * Fluxo:
 *   1. Suporte informa CPF ou e-mail do usuário
 *   2. Sistema busca e exibe nome + e-mail mascarado para confirmação
 *   3. Suporte confirma → link gerado → exibido para cópia
 *
 * Reutiliza POST /api/support/password-resets (já existente).
 */
export function EmitirSenhaModal({ open, onOpenChange }: EmitirSenhaModalProps) {
  const s = useEmitirSenha(open, onOpenChange);

  if (!open) return null;

  return (
    <Modal open={open} onClose={s.handleClose} title="Emitir Senha Provisória" size="md">
      <div className="space-y-5">
        {s.step === 'search' && (
          <EmitirSenhaSearchStep
            query={s.query}
            setQuery={s.setQuery}
            results={s.results}
            loading={s.loading}
            inputRef={s.inputRef}
            onSearch={s.handleSearch}
            onSelect={s.handleSelect}
          />
        )}

        {s.step === 'confirm' && s.selected && (
          <EmitirSenhaConfirmStep
            selected={s.selected}
            loading={s.loading}
            onBack={s.backToSearch}
            onIssue={s.handleIssue}
          />
        )}

        {s.step === 'done' && (
          <EmitirSenhaDoneStep
            token={s.token}
            expiresAt={s.expiresAt}
            onClose={s.handleClose}
            onCopy={s.handleCopy}
          />
        )}
      </div>
    </Modal>
  );
}
