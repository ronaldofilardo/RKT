import type { HelpAnchor } from '@content/help/types';

interface HelpArticleAnchorsProps {
  anchors?: readonly HelpAnchor[];
}

export function HelpArticleAnchors({ anchors }: HelpArticleAnchorsProps) {
  if (!anchors || anchors.length === 0) return null;

  return (
    <nav
      aria-label="Nesta página"
      className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-telemetry-border/20 bg-telemetry-surface/30 px-3 py-2.5"
    >
      <span className="text-xs font-semibold text-telemetry-text-muted mr-1">
        Nesta página:
      </span>
      {anchors.map((anchor) => (
        <a
          key={anchor.id}
          href={`#${anchor.id}`}
          className="rounded-full border border-telemetry-border/25 bg-telemetry-card/70 px-3 py-1 text-xs font-medium text-telemetry-text-primary hover:border-telemetry-blue/60 hover:text-telemetry-blue-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors"
        >
          {anchor.label}
        </a>
      ))}
    </nav>
  );
}
