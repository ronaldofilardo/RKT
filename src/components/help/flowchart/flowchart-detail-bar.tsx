import type { Route } from 'next';
import Link from 'next/link';
import type { DiagramNode } from '@content/help/flowchart-types';
import { ArrowRightIcon } from '../help-icons';

/** Barra fixa no rodapé do modal com resumo e atalhos do nó selecionado. */
export function FlowchartDetailBar({
  node,
  onOpenManual,
}: {
  readonly node: DiagramNode;
  readonly onOpenManual: (slug: string, anchor?: string) => void;
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-telemetry-border/20 bg-telemetry-elevated/60 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {node.actor ? (
            <span className="rounded-full border border-telemetry-blue/40 bg-telemetry-blue/10 px-2 py-0.5 text-[11px] font-semibold text-telemetry-blue-light">
              {node.actor}
            </span>
          ) : null}
          <p className="text-sm font-semibold text-telemetry-text-primary">{node.label}</p>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-telemetry-text-muted">{node.summary}</p>
      </div>

      {node.articleSlug || node.panelHref ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {node.articleSlug ? (
            <button
              type="button"
              onClick={() => onOpenManual(node.articleSlug ?? '', node.anchor)}
              className="rounded-lg border border-telemetry-border/30 bg-telemetry-card px-3 py-1.5 text-xs font-medium text-telemetry-text-primary hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
            >
              Ver no manual
            </button>
          ) : null}
          {node.panelHref ? (
            <Link
              href={node.panelHref as Route}
              className="inline-flex items-center gap-1 rounded-lg bg-telemetry-blue px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue-light"
            >
              <span>Abrir tela</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
