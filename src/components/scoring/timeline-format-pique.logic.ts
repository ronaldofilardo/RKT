import type { TimelinePoint } from '@/core/scoring/types';
import { resolvePointCourtZone } from '@/core/report/court-zone-scope.logic';

export interface PiqueBadgeInfo {
  label: 'Alvo' | 'Própria';
  title: string;
}

/** Formata um indicador discreto de quique para a Timeline e tooltips. */
export function formatPiqueBadge(point: TimelinePoint): PiqueBadgeInfo | null {
  const resolved = resolvePointCourtZone(point);
  if (!resolved) return null;
  const sideText = resolved.side === 'receiver' ? 'metade recebedor' : 'metade sacador';
  const scopeText = resolved.courtScope === 'target' ? 'quadra alvo (adversária)' : 'própria quadra';
  return {
    label: resolved.courtScope === 'target' ? 'Alvo' : 'Própria',
    title: `Quique: ${scopeText} · ${sideText} (${resolved.x}%, ${resolved.y}%)`,
  };
}
