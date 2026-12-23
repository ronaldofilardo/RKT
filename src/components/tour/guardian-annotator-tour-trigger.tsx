'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchAuthMe } from '@/lib/auth-me-client';
import { isGuardianAnnotatorTourDone, markGuardianAnnotatorTourDone } from '@/lib/onboarding-tour-flags';

interface GuardianAnnotatorTourTriggerProps {
  canOperate: boolean;
}

export function GuardianAnnotatorTourTrigger({ canOperate }: GuardianAnnotatorTourTriggerProps) {
  const [userId, setUserId] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!canOperate) { setVisible(false); return; }
    let cancelled = false;
    fetchAuthMe().then((data) => {
      if (cancelled) return;
      const uid = data?.user?.id ?? null;
      setUserId(uid);
      if (uid && !isGuardianAnnotatorTourDone(uid)) {
        setVisible(true);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [canOperate]);

  if (!visible || !userId) return null;

  const dismiss = () => {
    markGuardianAnnotatorTourDone(userId);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Mini tour de anotação"
      className="rounded-xl border border-telemetry-blue/40 bg-telemetry-blue/10 p-4 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="space-y-0.5">
        <p className="text-xs font-bold text-telemetry-blue-light uppercase tracking-wide">Modo Anotador ativo</p>
        <p className="text-xs text-telemetry-text-muted">Quer fazer o mini tour rápido da tela e do footer de /scoring?</p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={dismiss} className="min-h-[36px] px-3 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">
          Agora não
        </button>
        <Link
          href={'/onboarding?mode=guardian-annotator&next=/responsavel' as any}
          className="min-h-[36px] inline-flex items-center rounded-lg bg-telemetry-blue px-3.5 text-xs font-semibold text-white hover:bg-telemetry-blue-light"
        >
          Ver mini tour
        </Link>
      </div>
    </aside>
  );
}
