import Link from 'next/link';
import type { Route } from 'next';
import { ArrowLeftIcon, ArrowRightIcon } from './help-icons';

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
          className="rounded-xl border border-telemetry-border/25 bg-telemetry-surface/30 px-4 py-3 hover:border-telemetry-blue/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors"
        >
          <span className="inline-flex items-center gap-1 text-xs text-telemetry-text-muted"><ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" /><span>Anterior</span></span>
          <span className="block text-sm font-semibold text-telemetry-text-primary mt-0.5">{previous.title}</span>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}
      {next && (
        <Link
          href={`/help/${perfilSlug}/${next.slug}` as Route}
          className="rounded-xl border border-telemetry-border/25 bg-telemetry-surface/30 px-4 py-3 text-right hover:border-telemetry-blue/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors"
        >
          <span className="inline-flex items-center justify-end gap-1 text-xs text-telemetry-text-muted"><span>Próximo</span><ArrowRightIcon className="h-3.5 w-3.5 shrink-0" /></span>
          <span className="block text-sm font-semibold text-telemetry-text-primary mt-0.5">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
