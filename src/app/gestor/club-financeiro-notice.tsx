'use client';

import type { BillingAccountState } from '@/types/billing';

interface ClubFinanceiroNoticeProps {
  status: BillingAccountState['status'];
}

/** Aviso permanente de contratação e regra pós-degustação na aba Financeiro. */
export function ClubFinanceiroNotice({ status }: ClubFinanceiroNoticeProps) {
  if (status === 'ACTIVE' || status === 'EXEMPT') return null;

  return (
    <div className="rounded-xl border border-telemetry-border/30 bg-telemetry-surface p-4 text-xs sm:text-sm text-telemetry-text-secondary space-y-1.5">
      <p className="font-semibold text-telemetry-text-primary">
        Contratação e regras após o período de degustação
      </p>
      <p>
        Você pode contratar a plataforma a qualquer momento para manter todos os recursos liberados
        sem interrupções.
      </p>
      <p>
        Ao encerrar o prazo de degustação, todos os usuários (treinadores e atletas) cadastrados no
        período de degustação poderão somente consultar suas partidas com status finalizadas.
      </p>
    </div>
  );
}
