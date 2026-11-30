import type { ClubMatchItem } from './types';

export interface ClubMatchGroup {
  key: string;
  /** Cartaz de origem (resumo); null para partidas privadas avulsas. */
  source: ClubMatchItem['sourceMatch'] | null;
  /** Registro completo do cartaz quando presente no feed do gestor. */
  template: ClubMatchItem | null;
  matches: ClubMatchItem[];
}

function templateToSource(m: ClubMatchItem): NonNullable<ClubMatchItem['sourceMatch']> {
  return {
    id: m.id,
    scheduledAt: null,
    format: m.format,
    eventScope: m.eventScope,
    matchType: m.matchType,
    assignedCoachId: m.assignedCoachId,
    assignedCoach: m.assignedCoach,
    assignedCoaches: m.assignedCoaches,
    player1: { name: m.player1.name },
    player2: { name: m.player2.name },
    player1Partner: m.player1Partner ? { name: m.player1Partner.name } : null,
    player2Partner: m.player2Partner ? { name: m.player2Partner.name } : null,
  };
}

/** Agrupa todas as anotações derivadas por cartaz/partida-mãe; avulsas ficam no grupo final. */
export function groupClubMatches(matches: readonly ClubMatchItem[]): ClubMatchGroup[] {
  const templates = new Map<string, ClubMatchItem>();
  const annotations: ClubMatchItem[] = [];

  for (const m of matches) {
    if (m.isTemplate || m.isPublicTemplate) {
      templates.set(m.id, m);
    } else {
      annotations.push(m);
    }
  }

  const byTemplate = new Map<string, ClubMatchGroup>();

  for (const [id, tpl] of templates.entries()) {
    byTemplate.set(id, { key: id, source: templateToSource(tpl), template: tpl, matches: [] });
  }

  for (const match of annotations) {
    const key = match.sourceMatchId ?? 'private';
    const existing = byTemplate.get(key);
    if (existing) {
      existing.matches.push(match);
      continue;
    }
    byTemplate.set(key, {
      key,
      source: match.sourceMatch ?? null,
      template: null,
      matches: [match],
    });
  }

  return [...byTemplate.values()].sort((a, b) => {
    if (a.key === 'private') return 1;
    if (b.key === 'private') return -1;
    return 0;
  });
}

export function countDistinctClubMatches(matches: readonly ClubMatchItem[]): number {
  return groupClubMatches(matches).reduce((acc, g) => (g.key === 'private' ? acc + g.matches.length : acc + 1), 0);
}
