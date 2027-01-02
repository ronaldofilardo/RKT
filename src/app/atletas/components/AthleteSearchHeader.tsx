import { useRouter } from 'next/navigation';
import { homeForProfileString } from '@/core/access/home';
import { ContextSwitcher } from '@/components/ui/context-switcher';
import type { SessionContextOption } from '@/lib/auth-client-login';

interface AthleteSearchHeaderProps {
  athleteCount: number;
  onNewAthlete: () => void;
  title?: string;
  backHref?: string;
  newAthleteLabel?: string;
  activeContextId?: string | null;
  availableContexts?: SessionContextOption[];
  onContextSwitched?: () => void;
}

export function AthleteSearchHeader({
  athleteCount,
  onNewAthlete,
  title = 'Atletas',
  backHref,
  newAthleteLabel = 'Novo Atleta',
  activeContextId,
  availableContexts,
  onContextSwitched,
}: AthleteSearchHeaderProps) {
  const router = useRouter();

  return (
    <header className="bg-telemetry-base shadow-sm border-b border-telemetry-border/10 sticky top-0 z-10 safe-top">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push((backHref ?? homeForProfileString(sessionStorage.getItem('user_role'))) as any)}
            aria-label="Voltar para o dashboard"
            className="text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-telemetry-text-primary">{title}</h1>
          <span className="bg-telemetry-blue/20 text-telemetry-blue text-xs font-semibold px-2 py-1 rounded-full">
            {athleteCount}
          </span>
          {availableContexts && availableContexts.length > 1 && (
            <ContextSwitcher
              activeContextId={activeContextId}
              availableContexts={availableContexts}
              onContextSwitched={onContextSwitched}
            />
          )}
        </div>
        <button
          onClick={onNewAthlete}
          className="inline-flex items-center gap-2 px-4 py-2 bg-telemetry-blue text-white font-medium rounded-lg hover:opacity-90 transition-colors shadow-sm shadow-telemetry-blue/20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {newAthleteLabel}
        </button>
      </div>
    </header>
  );
}
