'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { AthleteEmancipationState } from '@/core/access/athlete-emancipation.logic';

interface DashboardEmancipationNoticeProps {
  emancipationStatus: AthleteEmancipationState | null;
  activeArea: string | null;
  userId: string | null;
}

/** Aviso pós-emancipação ou contagem regressiva de maioridade na UI do atleta (sem cron). */
export function DashboardEmancipationNotice({
  emancipationStatus,
  activeArea,
  userId,
}: DashboardEmancipationNoticeProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || activeArea !== 'ATLETA' || !emancipationStatus) return null;

  if (emancipationStatus.status === 'NOTICE_30D' && emancipationStatus.daysUntilMajority != null) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-3">
          <span>
            Faltam <strong>{emancipationStatus.daysUntilMajority} dia(s)</strong> para você completar 18 anos e assumir integralmente sua conta no RKT.
          </span>
          <button type="button" onClick={() => setDismissed(true)} className="text-amber-300 hover:underline shrink-0">
            Dispensar
          </button>
        </div>
      </div>
    );
  }

  if (emancipationStatus.status === 'EMANCIPATED' && emancipationStatus.justEmancipated) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3" data-userid={userId ?? undefined}>
          <div>
            <p className="font-semibold text-emerald-100">Você agora é responsável pela sua conta</p>
            <p className="text-emerald-200/90 mt-0.5">
              Ao completar 18 anos, a tutela do responsável foi encerrada automaticamente. Revise seus dados e preferências de privacidade.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/dados-pessoais" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500">
              Revisar meus dados
            </Link>
            <button type="button" onClick={() => setDismissed(true)} className="text-emerald-300 hover:underline">
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
