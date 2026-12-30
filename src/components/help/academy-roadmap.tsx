import Link from 'next/link';
import type { HelpRoadmapStep } from '@content/help/types';

export interface AcademyRoadmapProps {
  perfilSlug: string;
  steps?: readonly HelpRoadmapStep[];
}

/** Roadmap guiado exibido no topo da página do perfil na Academy. */
export function AcademyRoadmap({ perfilSlug, steps }: AcademyRoadmapProps) {
  if (!steps || steps.length === 0) return null;

  return (
    <section
      aria-labelledby="roadmap-titulo"
      className="mb-8 rounded-lg border border-telemetry-border/30 bg-telemetry-surface/40 p-4 sm:p-5"
    >
      <h2 id="roadmap-titulo" className="mb-3 text-base font-semibold text-telemetry-text-primary">
        Passo a passo recomendado
      </h2>
      <ol className="grid gap-2.5 sm:grid-cols-2">
        {steps.map((item) => {
          const hash = item.anchor ? `#${item.anchor}` : '';
          return (
            <li key={`${item.step}-${item.slug}`}>
              <Link
                href={`/help/${perfilSlug}/${item.slug}${hash}`}
                className="flex items-center gap-3 rounded-lg border border-telemetry-border/20 bg-telemetry-base/40 px-3 py-2.5 text-sm hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-telemetry-blue/40 bg-telemetry-surface text-xs font-semibold text-telemetry-blue-light"
                >
                  {item.step}
                </span>
                <span className="font-medium text-telemetry-text-primary">{item.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
