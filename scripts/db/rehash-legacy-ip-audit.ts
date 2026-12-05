import { Prisma } from '@prisma/client';
import type { DbEnv } from '../../src/lib/db/db-target';
import { getIpHashSecret } from '../../src/lib/hash-ip';
import { createScriptPrisma } from './script-prisma';
import { rehashLegacyIpValue, sanitizeLegacyAuditRow } from './rehash-legacy-ip.logic';

function parseCliFlags(argv: string[]): { env: DbEnv; apply: boolean } {
  const envArg = argv.find((a) => a.startsWith('--env='))?.slice('--env='.length);
  const env: DbEnv = envArg === 'test' || envArg === 'production' ? envArg : 'development';
  const apply = argv.includes('--apply');
  return { env, apply };
}

function loadLocalEnvIfNeeded(env: DbEnv): void {
  if (env === 'production') return;
  process.env.NODE_ENV = env;
  const nextEnvPath = require.resolve('@next/env', { paths: [require.resolve('next')] });
  const { loadEnvConfig } = require(nextEnvPath) as { loadEnvConfig: (dir: string, dev?: boolean) => void };
  loadEnvConfig(process.cwd(), true);
}

async function processAuditLogs(prisma: ReturnType<typeof createScriptPrisma>, apply: boolean) {
  let updated = 0;
  let cursorId: string | undefined;
  while (true) {
    const rows = await prisma.auditLog.findMany({
      take: 200,
      ...(cursorId ? { skip: 1, cursor: { id: cursorId } } : {}),
      orderBy: { id: 'asc' },
      select: { id: true, action: true, resourceId: true, ipHash: true, meta: true },
    });
    if (rows.length === 0) break;
    cursorId = rows[rows.length - 1].id;
    for (const row of rows) {
      const ipRes = rehashLegacyIpValue(row.ipHash);
      const metaRes = sanitizeLegacyAuditRow(row.action, row.resourceId, row.meta);
      if (!ipRes.changed && !metaRes.changed) continue;
      updated += 1;
      if (!apply) continue;
      const metaVal = metaRes.nextMeta === null ? Prisma.JsonNull : (metaRes.nextMeta as Prisma.InputJsonValue);
      await prisma.auditLog.update({
        where: { id: row.id },
        data: { ipHash: ipRes.nextValue, resourceId: metaRes.nextResourceId, meta: metaVal },
      });
    }
  }
  return updated;
}

async function processConsentTable(
  label: 'consentRecord' | 'consentEvent',
  prisma: ReturnType<typeof createScriptPrisma>,
  apply: boolean,
) {
  let updated = 0;
  let cursorId: string | undefined;
  while (true) {
    const rows = label === 'consentRecord'
      ? await prisma.consentRecord.findMany({ take: 200, ...(cursorId ? { skip: 1, cursor: { id: cursorId } } : {}), orderBy: { id: 'asc' }, select: { id: true, ipHash: true } })
      : await prisma.consentEvent.findMany({ take: 200, ...(cursorId ? { skip: 1, cursor: { id: cursorId } } : {}), orderBy: { id: 'asc' }, select: { id: true, ipHash: true } });
    if (rows.length === 0) break;
    cursorId = rows[rows.length - 1].id;
    for (const row of rows) {
      const ipRes = rehashLegacyIpValue(row.ipHash);
      if (!ipRes.changed) continue;
      updated += 1;
      if (!apply) continue;
      if (label === 'consentRecord') {
        await prisma.consentRecord.update({ where: { id: row.id }, data: { ipHash: ipRes.nextValue } });
      } else {
        await prisma.consentEvent.update({ where: { id: row.id }, data: { ipHash: ipRes.nextValue } });
      }
    }
  }
  return updated;
}

async function main(): Promise<void> {
  const { env, apply } = parseCliFlags(process.argv.slice(2));
  loadLocalEnvIfNeeded(env);
  getIpHashSecret();
  const prisma = createScriptPrisma(env);
  try {
    const auditLogs = await processAuditLogs(prisma, apply);
    const consentRecords = await processConsentTable('consentRecord', prisma, apply);
    const consentEvents = await processConsentTable('consentEvent', prisma, apply);
    const mode = apply ? 'APPLY' : 'DRY-RUN';
    console.log(JSON.stringify({ mode, env, auditLogs, consentRecords, consentEvents }));
  } finally {
    await prisma.$disconnect();
  }
}

void main();
