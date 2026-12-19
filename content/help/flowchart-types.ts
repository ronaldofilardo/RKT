/**
 * Tipos puros dos fluxogramas visuais em SVG por perfil da Academy.
 * Separados de `content/help/types.ts` para manter o módulo leve e sem MDX.
 */

export type DiagramNodeKind = 'main' | 'actor' | 'decision' | 'branch';

export type DiagramEdgeStyle = 'primary' | 'handoff' | 'ok' | 'warn';

export interface DiagramNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly kind: DiagramNodeKind;
  readonly label: string;
  readonly sublabel?: string;
  readonly actor?: string;
  readonly summary: string;
  readonly articleSlug?: string;
  readonly anchor?: string;
  readonly panelHref?: string;
}

export interface DiagramEdge {
  readonly id: string;
  readonly path: string;
  readonly style: DiagramEdgeStyle;
  readonly label?: string;
  readonly labelX?: number;
  readonly labelY?: number;
  readonly bidirectional?: boolean;
}

export interface ProfileFlowchart {
  readonly title: string;
  readonly subtitle: string;
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
  readonly nodes: readonly DiagramNode[];
  readonly edges: readonly DiagramEdge[];
}
