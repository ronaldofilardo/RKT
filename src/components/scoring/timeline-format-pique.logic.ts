import type { TimelinePoint } from '@/core/scoring/types';
import { resolveFirstFaultCourtZone, resolvePointCourtZone } from '@/core/report/court-zone-scope.logic';

export interface PiqueBadgeInfo {
  label: 'Alvo' | 'Própria' | '1º: Alvo' | '1º: Própria';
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

/** Formata um indicador discreto do quique da 1ª falta para a Timeline e tooltips. */
export function formatFirstFaultPiqueBadge(point: TimelinePoint): PiqueBadgeInfo | null {
  const resolved = resolveFirstFaultCourtZone(point);
  if (!resolved) return null;
  const sideText = resolved.side === 'receiver' ? 'metade recebedor' : 'metade sacador';
  const scopeText = resolved.courtScope === 'target' ? 'quadra alvo (adversária)' : 'própria quadra';
  return {
    label: resolved.courtScope === 'target' ? '1º: Alvo' : '1º: Própria',
    title: `Quique 1º saque: ${scopeText} · ${sideText} (${resolved.x}%, ${resolved.y}%)`,
  };
}
