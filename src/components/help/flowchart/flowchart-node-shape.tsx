import type { DiagramNode } from '@content/help/flowchart-types';

/** Renderiza a forma geométrica do nó com tokens `--telemetry-*` (claro e escuro). */
export function FlowchartNodeShape({
  node,
  isSelected,
}: {
  readonly node: DiagramNode;
  readonly isSelected: boolean;
}) {
  const strokeWidth = isSelected ? 2.5 : 1.6;

  if (node.kind === 'decision') {
    const midX = node.x + node.width / 2;
    const midY = node.y + node.height / 2;
    const points = `${midX},${node.y} ${node.x + node.width},${midY} ${midX},${node.y + node.height} ${node.x},${midY}`;
    return (
      <polygon
        points={points}
        fill={isSelected ? 'rgb(var(--telemetry-alert) / 0.16)' : 'rgb(var(--telemetry-card))'}
        stroke="rgb(var(--telemetry-alert))"
        strokeWidth={strokeWidth}
      />
    );
  }

  const stroke =
    node.kind === 'main'
      ? 'rgb(var(--telemetry-blue-light))'
      : node.kind === 'actor'
        ? 'rgb(var(--telemetry-text-muted))'
        : 'rgb(var(--telemetry-purple))';
  const fill = isSelected
    ? 'rgb(var(--telemetry-blue) / 0.18)'
    : node.kind === 'actor'
      ? 'rgb(var(--telemetry-elevated))'
      : 'rgb(var(--telemetry-card))';

  return (
    <rect
      x={node.x}
      y={node.y}
      width={node.width}
      height={node.height}
      rx={node.kind === 'main' ? 8 : 6}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={node.kind === 'actor' ? '5 3' : undefined}
    />
  );
}
