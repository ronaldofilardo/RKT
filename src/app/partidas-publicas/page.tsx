'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { useAreaPath } from '@/hooks/use-area-path';
import { usePublicMatchPool, type PoolTabScope, type PublicPoolMatch } from './usePublicMatchPool';
import { PublicPoolList } from './public-pool-list';
import { resolveTemplateMatchForAnnotation } from '@/components/dashboard/match-card-annotate.api';
import { CompassIcon, LockIcon } from '@/components/ui/status-icons';

export default function PublicMatchesPage() {
  const [scope, setScope] = useState<PoolTabScope>('public');
  const pool = usePublicMatchPool(scope);
  const router = useRouter();
  const toAreaPath = useAreaPath();
  const [annotatingId, setAnnotatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function annotate(match: PublicPoolMatch) {
    if (match.myAnnotationId) {
      router.push(toAreaPath(`/match/${match.myAnnotationId}/scoring`) as never);
      return;
    }
    setAnnotatingId(match.id);
    setNotice(null);
    try {
      const result = await resolveTemplateMatchForAnnotation(match.id);
      if (result.ok) {
        router.push(toAreaPath(`/match/${result.matchId}/scoring`) as never);
        return;
      }
      setNotice(result.message);
    } catch {
      setNotice('Não foi possível iniciar a anotação.');
    } finally {
      setAnnotatingId(null);
    }
  }

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary">
      <DashboardChrome title="Partidas para Anotar" />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold">Partidas para Anotar</h1>
          <p className="text-sm text-telemetry-text-muted">
            Escolha uma partida pública ou do seu círculo e crie sua própria anotação isolada.
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setScope('public')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue ${scope === 'public' ? 'bg-telemetry-volt text-telemetry-base' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}>
              <CompassIcon className="w-4 h-4 shrink-0" /> Pool Público
            </button>
            <button type="button" onClick={() => setScope('private')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue ${scope === 'private' ? 'bg-telemetry-volt text-telemetry-base' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}>
              <LockIcon className="w-4 h-4 shrink-0" /> Meu Círculo (Clube / Envolvidos)
            </button>
          </div>
          <input
            type="search"
            value={pool.search}
            onChange={(event) => pool.setSearch(event.target.value)}
            placeholder="Buscar por atleta, torneio, clube ou categoria"
            aria-label="Buscar partidas públicas"
            className="w-full px-3 py-2 border border-telemetry-border/10 rounded-lg bg-telemetry-elevated text-telemetry-text-primary placeholder-telemetry-text-muted/50"
          />
        </header>

        {notice && (
          <div className="rounded-xl border border-telemetry-alert/40 bg-telemetry-card p-4" role="status">
            <p className="text-sm text-telemetry-text-primary">{notice}</p>
          </div>
        )}

        <PublicPoolList
          matches={pool.matches}
          loading={pool.loading}
          loadingMore={pool.loadingMore}
          error={pool.error}
          hasMore={pool.hasMore}
          annotatingId={annotatingId}
          onAnnotate={annotate}
          onLoadMore={pool.loadMore}
          onRetry={pool.reload}
        />
      </main>
    </div>
  );
}
