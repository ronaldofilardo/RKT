import type { Prisma } from '@prisma/client';
import { recordMatchAudit } from './match-audit.service';

export interface VoidPointLogOptions {
  voidPointLogId?: string;
  voidedByUserId?: string;
  voidReason?: string;
  voidLastPoint?: boolean;
  isUndo?: boolean;
}

async function voidLatestPoint(
  tx: Prisma.TransactionClient,
  matchId: string,
  voidedByUserId: string | null,
  voidReason: string | null,
): Promise<void> {
  const lastLog = await tx.pointLog.findFirst({
    where: { matchId, voidedAt: null },
    orderBy: { sequenceNumber: 'desc' },
  });
  if (lastLog) {
    await tx.pointLog.update({
      where: { id: lastLog.id },
      data: { voidedAt: new Date(), sequenceNumber: null, voidedByUserId, voidReason },
    });
    await recordMatchAudit(
      { action: 'POINT_VOIDED', matchId, actorUserId: voidedByUserId, meta: { pointId: lastLog.id, voidReason, via: 'UNDO_PATCH' } },
      tx,
    );
  }
}

export async function voidPointLogSegment(
  tx: Prisma.TransactionClient,
  matchId: string,
  options: VoidPointLogOptions,
): Promise<void> {
  const voidedByUserId = options.voidedByUserId ?? null;
  const voidReason = options.voidReason ?? (options.isUndo ? 'UNDO' : null);

  if (options.voidPointLogId) {
    const updateResult = await tx.pointLog.updateMany({
      where: { id: options.voidPointLogId, matchId, voidedAt: null },
      data: { voidedAt: new Date(), sequenceNumber: null, voidedByUserId, voidReason },
    });
    if (updateResult.count > 0) {
      await recordMatchAudit(
        { action: 'POINT_VOIDED', matchId, actorUserId: voidedByUserId, meta: { pointId: options.voidPointLogId, voidReason, via: 'UNDO_PATCH' } },
        tx,
      );
    } else if (options.voidLastPoint || options.isUndo) {
      await voidLatestPoint(tx, matchId, voidedByUserId, voidReason);
    }
  } else if (options.voidLastPoint || options.isUndo) {
    await voidLatestPoint(tx, matchId, voidedByUserId, voidReason);
  }
}
