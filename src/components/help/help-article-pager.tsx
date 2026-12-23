import Link from 'next/link';
import type { Route } from 'next';

interface PagerItem {
  slug: string;
  title: string;
}

interface HelpArticlePagerProps {
  perfilSlug: string;
  previous?: PagerItem | null;
  next?: PagerItem | null;
}

export function HelpArticlePager({ perfilSlug, previous, next }: HelpArticlePagerProps) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Navegação entre artigos"
      className="mt-10 pt-6 border-t border-telemetry-border/20 grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {previous ? (
        <Link
          href={`/help/${perfilSlug}/${previous.slug}` as Route}
          className="rounded-xl border border-telemetry-border/25 bg-telemetry-surface/30 px-4 py-3 hover:border-telemetry-blue/50 transition-colors"
        >
          <span className="block text-[11px] uppercase tracking-wide text-telemetry-text-muted">← Anterior</span>
          <span className="block text-sm font-semibold text-telemetry-text-primary mt-0.5">{previous.title}</span>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}
      {next && (
        <Link
          href={`/help/${perfilSlug}/${next.slug}` as Route}
          className="rounded-xl border border-telemetry-border/25 bg-telemetry-surface/30 px-4 py-3 text-right hover:border-telemetry-blue/50 transition-colors"
        >
          <span className="block text-[11px] uppercase tracking-wide text-telemetry-text-muted">Próximo →</span>
          <span className="block text-sm font-semibold text-telemetry-text-primary mt-0.5">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
