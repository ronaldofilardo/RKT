'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface RemovalNoticeData {
  notice: 'REMOVED_BY_GESTOR';
  role: 'ATHLETE' | 'COACH';
  ctName: string;
  endedAt: string | null;
  isMinor: boolean;
}

export default function VinculoEncerradoPage() {
  const [notice, setNotice] = useState<RemovalNoticeData | null>(null);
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
  const isMinor = Boolean(notice?.isMinor);

  return (
    <main className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-telemetry-orange/40 bg-telemetry-card p-6 space-y-4 text-center">
        <h1 className="text-xl font-bold">Vínculo encerrado pelo gestor</h1>
        <p className="text-sm text-telemetry-text-muted">
          O gestor da academia <strong className="text-telemetry-text-primary">{ctName}</strong> solicitou o seu desligamento.
        </p>

        {isMinor ? (
          <p className="text-xs text-telemetry-text-muted rounded-lg border border-amber-400/30 bg-telemetry-elevated p-3">
            Converse com seu responsável legal para falar com a administração da academia ou gerenciar seu histórico.
          </p>
        ) : (
          <div className="space-y-2.5 pt-2">
            <p className="text-xs text-telemetry-text-muted">
              Você pode entrar em contato com o gestor da academia ou reativar sua conta individual com um plano pago.
            </p>
            <Link
              href="/help/planos"
              className="block w-full rounded-xl bg-telemetry-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-telemetry-blue-light"
            >
              Reativar com um plano pago
            </Link>
            <Link
              href="/dados-pessoais"
              className="block w-full rounded-xl border border-telemetry-border/30 px-4 py-2 text-xs font-medium text-telemetry-text-muted hover:text-telemetry-text-primary"
            >
              Gerenciar ou encerrar minha conta
            </Link>
          </div>
        )}

        <Link href="/dashboard" className="inline-block text-xs text-telemetry-text-muted underline">
          Continuar para o painel
        </Link>
      </div>
    </main>
  );
}
