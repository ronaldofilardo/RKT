import { NextResponse } from 'next/server';
import { canAnnotateMatch, type Actor } from '@/core/access';
import type { DoublesArrangement } from '@/core/scoring/types';
import { getMatchAccess } from '@/services/match-access-service';

type GuardMatch = {
  state: string;
  isTemplate?: boolean;
  isPublicTemplate?: boolean;
  createdByUserId?: string | null;
  ctId?: string | null;
};

type ServeIndexPair = DoublesArrangement['serveIndex'];

function isServeIdx(val: unknown): val is 0 | 1 {
  return val === 0 || val === 1;
}

function unwrapScoreState(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const rec = obj as Record<string, unknown>;
  const inner = rec.state && typeof rec.state === 'object' ? rec.state : rec;
  return inner as Record<string, unknown>;
}

export function resolveArrangementServeIndex(
  inputServeIndex: ServeIndexPair | undefined,
  rawScoreState: unknown,
): ServeIndexPair {
  if (inputServeIndex) return inputServeIndex;
  const state = unwrapScoreState(rawScoreState);
  const doubles = state?.doubles as { serveIndex?: { player1?: unknown; player2?: unknown } } | undefined;
  const p1 = doubles?.serveIndex?.player1;
  const p2 = doubles?.serveIndex?.player2;
  if (isServeIdx(p1) && isServeIdx(p2)) {
    return { player1: p1, player2: p2 };
  }
  return { player1: 0, player2: 0 };
}

export async function validateArrangementTarget(
  match: GuardMatch,
  matchId: string,
  actor: Actor,
): Promise<NextResponse | null> {
  const matchAccess = await getMatchAccess(matchId, match);
  if (!matchAccess || !canAnnotateMatch(actor, matchAccess)) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Sem permissão para alterar arranjo desta partida' },
      { status: 403 },
    );
  }
  if (match.isTemplate || match.isPublicTemplate) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'Cartazes não permitem alteração de arranjo' },
      { status: 403 },
    );
  }
  if (match.state === 'FINISHED' || match.state === 'CANCELLED') {
    return NextResponse.json(
      { error: 'MATCH_NOT_EDITABLE', message: 'Partida encerrada ou cancelada' },
      { status: 409 },
    );
  }
  return null;
}
