import { prisma } from '@/lib/prisma';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import { mapExemptionHistoryItem, type PrismaExemptionHistoryRow } from './exemptions-history-mapper.logic';
import {
  buildExemptionsHistoryWhere,
  matchesEffectiveHistoryStatus,
  type ExemptionsHistoryQueryParams,
} from './exemptions-history-where.logic';

export type { ExemptionsHistoryQueryParams, HistoryStatusFilter } from './exemptions-history-where.logic';

export interface ExemptionsHistoryResult {
  items: ExemptionHistoryItemDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const MEMORY_STATUS_CAP = 1000;
const HISTORY_INCLUDE = {
  ct: { select: { id: true, name: true, cnpj: true } },
  user: { select: { id: true, name: true, email: true } },
  grantedBy: { select: { name: true } },
  revokedBy: { select: { name: true } },
} as const;

export async function listExemptionsHistory(
  params: ExemptionsHistoryQueryParams,
  now: Date = new Date(),
): Promise<ExemptionsHistoryResult> {
  const where = buildExemptionsHistoryWhere(params);
  const needsMemoryEval = params.status === 'ACTIVE' || params.status === 'ENDING_CYCLE' || params.status === 'EXPIRED_OR_EXHAUSTED';
  const offset = (params.page - 1) * params.pageSize;

  if (!needsMemoryEval) {
    const [total, rows] = await Promise.all([
      prisma.billingExemption.count({ where }),
      prisma.billingExemption.findMany({
        where, orderBy: { grantedAt: 'desc' }, skip: offset, take: params.pageSize, include: HISTORY_INCLUDE,
      }),
    ]);
    return {
      items: (rows as unknown as PrismaExemptionHistoryRow[]).map((r) => mapExemptionHistoryItem(r, now)),
      total, page: params.page, pageSize: params.pageSize, totalPages: Math.max(1, Math.ceil(total / params.pageSize)),
    };
  }

  const candidates = await prisma.billingExemption.findMany({
    where, orderBy: { grantedAt: 'desc' }, take: MEMORY_STATUS_CAP, include: HISTORY_INCLUDE,
  });
  const mapped = (candidates as unknown as PrismaExemptionHistoryRow[])
    .map((r) => mapExemptionHistoryItem(r, now))
    .filter((item) => matchesEffectiveHistoryStatus(item, params.status));
  const total = mapped.length;
  return {
    items: mapped.slice(offset, offset + params.pageSize),
    total, page: params.page, pageSize: params.pageSize, totalPages: Math.max(1, Math.ceil(total / params.pageSize)),
  };
}
