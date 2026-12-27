'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ClubRemovalNotice } from '@/services/club-removal-notice.logic';
import { NOTICE_HEADER_COPY, ROLE_PLAN_COPY, getUnlinkNoticeAckKey } from './vinculo-encerrado-copy';

export default function VinculoEncerradoPage() {
  const router = useRouter();
  const [notice, setNotice] = useState<ClubRemovalNotice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch('/api/auth/club-removal-notice')
      .then((res) => res.json())
      .then((data) => setNotice(data?.notice ?? null))
      .catch(() => setNotice(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4">
        <p className="text-sm text-telemetry-text-muted">Carregando status do vínculo...</p>
      </main>
    );
  }

  const ctName = notice?.ctName ?? 'sua academia';
  const kind = notice?.notice ?? 'UNLINKED_APPROVED';
  const role = notice?.role ?? 'ATHLETE';
  const header = NOTICE_HEADER_COPY[kind];
  const roleCopy = ROLE_PLAN_COPY[role];
  const isMinor = Boolean(notice?.isMinor);

  const handleContinue = () => {
    const userId = typeof window !== 'undefined' ? window.sessionStorage?.getItem('user_id') : null;
    const ackKey = getUnlinkNoticeAckKey(userId, notice?.endedAt ?? null);
    if (ackKey && typeof window !== 'undefined') window.localStorage?.setItem(ackKey, 'true');
    router.push(roleCopy.continueHref as any);
  };

  return (
    <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-telemetry-orange/40 bg-telemetry-card p-6 space-y-4">
        <div className="text-center space-y-1.5">
          <h1 className="text-xl font-bold">{header.title}</h1>
          <p className="text-sm text-telemetry-text-muted">{header.subtitle(ctName)}</p>
        </div>

        <div className="rounded-xl border border-telemetry-border/20 bg-telemetry-elevated/60 p-4 space-y-2 text-xs text-telemetry-text-muted">
          <p className="font-semibold text-telemetry-text-primary">Você agora está em uma conta de degustação</p>
          <ul className="list-disc pl-4 space-y-1 leading-relaxed">
            <li>Sua conta não está mais coberta pelo plano de <strong className="text-telemetry-text-primary">{ctName}</strong>.</li>
            <li>Franquia gratuita: <strong className="text-telemetry-text-primary">3 partidas gratuitas</strong> para testar o uso individual.</li>
            <li>Após as 3 partidas: <strong className="text-telemetry-text-primary">30 dias em modo consulta</strong> com exportação gratuita.</li>
            <li>Depois de D+60 sem assinatura ou novo vínculo: carência fria e anonimização dos dados civis com descarte de áudios.</li>
            <li>As partidas disputadas pelo clube permanecem preservadas no histórico do clube (somente leitura).</li>
          </ul>
        </div>

        {isMinor ? (
          <p className="text-xs text-telemetry-text-muted rounded-lg border border-amber-400/30 bg-telemetry-elevated p-3 text-center">
            Converse com seu responsável legal para contratar um plano individual ou vincular sua conta a outra academia.
          </p>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-telemetry-text-muted text-center">{roleCopy.description}</p>
            <Link href="/help/planos" className="block w-full text-center rounded-xl bg-telemetry-blue px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
              {roleCopy.planLabel}
            </Link>
            <Link href="/dados-pessoais" className="block w-full text-center rounded-xl border border-telemetry-border/30 px-4 py-2 text-xs font-medium text-telemetry-text-muted hover:text-telemetry-text-primary">
              Gerenciar ou encerrar minha conta
            </Link>
          </div>
        )}

        <button type="button" onClick={handleContinue} className="w-full text-center text-xs text-telemetry-text-muted underline cursor-pointer pt-1">
          Entendi — continuar para o painel
        </button>
      </div>
    </main>
  );
}
