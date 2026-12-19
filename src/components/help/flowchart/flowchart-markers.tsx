/** Marcadores de ponta de seta do fluxograma SVG (tokens `--telemetry-*`). */
export function FlowchartMarkers({ idPrefix }: { readonly idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-primary`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="rgb(var(--telemetry-blue-light))" />
      </marker>
      <marker id={`${idPrefix}-handoff`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="rgb(var(--telemetry-text-muted))" />
      </marker>
      <marker id={`${idPrefix}-ok`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="rgb(var(--telemetry-volt))" />
      </marker>
      <marker id={`${idPrefix}-warn`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="rgb(var(--telemetry-alert))" />
      </marker>
    </defs>
  );
}
