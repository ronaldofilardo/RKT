'use client';

import type { MembershipItem, TrainingCenter, UserItem } from './types';
import { ClubeGestorItemRow, type GestorEntry } from './clube-gestor-item';

export function groupGestoresByClub(
  clubs: TrainingCenter[],
  memberships: MembershipItem[],
  users: UserItem[],
): { byClub: Map<string, GestorEntry[]>; orphans: GestorEntry[] } {
  const userById = new Map(users.map((u) => [u.id, u]));
  const clubIds = new Set(clubs.map((c) => c.id));
  const byClub = new Map<string, GestorEntry[]>();
  const orphans: GestorEntry[] = [];
  for (const m of memberships) {
    if (m.kind !== 'GESTOR') continue;
    const entry: GestorEntry = { membership: m, user: userById.get(m.userId) };
    if (m.ctId && clubIds.has(m.ctId)) {
      const list = byClub.get(m.ctId) ?? [];
      list.push(entry);
      byClub.set(m.ctId, list);
    } else {
      orphans.push(entry);
    }
  }
  return { byClub, orphans };
}

interface OrphanGestoresSectionProps {
  gestores: GestorEntry[];
  onEdit: (user: UserItem) => void;
  onRevokeSessions: (user: UserItem) => void;
  onGenerateLink: (user: UserItem) => void;
}

/** Exibe gestores sem academia vinculada (caso excepcional) sem perder ações administrativas. */
export function OrphanGestoresSection({
  gestores, onEdit, onRevokeSessions, onGenerateLink,
}: OrphanGestoresSectionProps) {
  if (gestores.length === 0) return null;

  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-telemetry-text-primary">
        Gestores sem academia vinculada ({gestores.length})
      </h3>
      <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 px-4 py-2 divide-y divide-telemetry-border/10">
        {gestores.map((entry) => (
          <ClubeGestorItemRow
            key={entry.membership.id}
            entry={entry}
            onEdit={onEdit}
            onRevokeSessions={onRevokeSessions}
            onGenerateLink={onGenerateLink}
          />
        ))}
      </div>
    </section>
  );
}
