import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

/**
 * Endpoint público de readiness/health check do banco e histórico de migrations.
 * Não expõe metadados internos de tabelas ou colunas na resposta HTTP.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const tableCheck = await prisma.$queryRaw<Array<{ tbl: string | null }>>`
      SELECT to_regclass('public._prisma_migrations')::text AS tbl
    `;

    if (tableCheck[0]?.tbl) {
      const pending = await prisma.$queryRaw<Array<{ count: number }>>`
        SELECT COUNT(*)::int AS count
        FROM "_prisma_migrations"
        WHERE finished_at IS NULL AND rolled_back_at IS NULL
      `;
      if ((pending[0]?.count ?? 0) > 0) {
        return NextResponse.json({ status: 'degraded', db: 'migrations_failed' }, { status: 503 });
      }
    }

    return NextResponse.json({ status: 'ok', db: 'up' }, { status: 200 });
  } catch (error) {
    logger.error('[HEALTH_CHECK]', error);
    return NextResponse.json({ status: 'degraded', db: 'error' }, { status: 503 });
  }
}
