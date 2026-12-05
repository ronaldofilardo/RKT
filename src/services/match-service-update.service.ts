import { prisma } from "@/lib/prisma";
import { getPrismaErrorCode } from "@/lib/errors";
import { recordMatchAudit } from "./match-audit.service";
import {
  sanitizeMatchUpdate,
  buildMatchUpdateData,
} from "./match-service-operations.logic";

export async function updateMatch(
  id: string,
  data: Record<string, unknown>,
  expectedVersion?: number,
  actorUserId?: string,
) {
  const match = await prisma.match.findFirst({ where: { id } });
  if (!match) return null;

  const sanitized = sanitizeMatchUpdate(data);
  const updateData = buildMatchUpdateData(sanitized);

  const whereClause = expectedVersion !== undefined ? { id, version: expectedVersion } : { id };

  try {
    const updated = await prisma.match.update({
      where: whereClause,
      data: { ...updateData, version: { increment: 1 } },
      include: { player1: true, player2: true },
    });
    if (updateData.visibility && updateData.visibility !== match.visibility) {
      await recordMatchAudit({
        action: 'VISIBILITY_CHANGED',
        matchId: id,
        actorUserId: actorUserId ?? null,
        ctId: match.ctId ?? null,
        meta: { from: match.visibility, to: updateData.visibility },
      });
    }
    return updated;
  } catch (error) {
    if (getPrismaErrorCode(error) === 'P2025') return { error: 'VERSION_CONFLICT' } as const;
    throw error;
  }
}
