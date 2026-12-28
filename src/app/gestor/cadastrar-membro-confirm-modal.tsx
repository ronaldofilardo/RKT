'use client';

import { Modal } from '@/components/ui/modal';
import type { SeatQuotaWarning } from '@/core/billing/seat-quota-rules';

export type MemberType = 'TREINADOR' | 'ATLETA';

export interface CadastroResult {
  userId?: string;
  tempPassword?: string;
  linkExpiresAt?: string;
  type: MemberType;
  isExistingUser?: boolean;
  userName?: string;
  isMinor?: boolean;
  guardianName?: string;
  quotaWarning?: SeatQuotaWarning | null;
}

interface CadastrarMembroConfirmModalProps {
  open: boolean;
  result: CadastroResult | null;
  onClose: () => void;
}

export function CadastrarMembroConfirmModal({ open, result, onClose }: CadastrarMembroConfirmModalProps) {
  if (!open || !result) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={result.isExistingUser ? 'Vínculo feito com sucesso' : 'Cadastro concluído'}
      size="md"
    >
      <div className="text-center">
        <p className="text-sm text-telemetry-text-muted mb-6">
          {result.isExistingUser
            ? `${result.userName ?? (result.type === 'TREINADOR' ? 'Treinador' : 'Atleta')} já tinha conta no RKT e agora está vinculado ao clube.`
            : 'Feito! Compartilhe a senha abaixo para o primeiro acesso.'}
        </p>

        {result.isExistingUser ? (
          <div className="bg-telemetry-volt/10 border border-telemetry-volt/30 rounded-lg p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-telemetry-volt mb-1">Conta já existente no sistema</p>
            <p className="text-xs text-telemetry-text-muted">
              O profissional continuará acessando normalmente com seu e-mail/CPF e a senha que já utiliza.
            </p>
          </div>
        ) : (
          <div className="bg-telemetry-alert/10 border border-telemetry-alert/30 rounded-lg p-4 mb-6">
            <p className="text-xs font-medium text-telemetry-alert mb-1">Senha temporária</p>
            <p className="text-sm font-mono font-bold text-telemetry-alert">{result.tempPassword}</p>
            <p className="text-xs text-telemetry-text-muted mt-1">Formato: data de nascimento (DDMMAAAA)</p>
          </div>
        )}

        {result.quotaWarning?.exceeded && (
          <div className="bg-telemetry-alert/10 border border-telemetry-alert/40 rounded-lg p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-telemetry-alert mb-1">
              Limite do plano ultrapassado ({result.quotaWarning.currentCount}/{result.quotaWarning.limit})
            </p>
            <p className="text-xs text-telemetry-text-muted">{result.quotaWarning.message}</p>
            <p className="text-[11px] text-telemetry-alert-light mt-2 font-medium">
              {result.quotaWarning.contactSupport
                ? 'Fale com o suporte para expandir a capacidade da academia.'
                : `Sugestão de upgrade: ${result.quotaWarning.suggestedUpgradePlanName ?? 'plano superior'} (disponível em Clube → Financeiro).`}
            </p>
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="bg-telemetry-blue text-white font-semibold py-2.5 px-6 rounded-xl hover:opacity-90 text-sm cursor-pointer transition-opacity"
          >
            Continuar
          </button>
        </div>
      </div>
    </Modal>
  );
}
