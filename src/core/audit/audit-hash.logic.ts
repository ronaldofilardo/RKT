import { createHash } from 'crypto';

export const GENESIS_HASH = 'GENESIS';

export interface AuditHashPayload {
  chainSeq: number;
  prevHash: string;
  actorUserId?: string | null;
  actorProfile?: string | null;
  actorCtId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  ctId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
  meta?: unknown;
  createdAt: Date | string;
}

export interface AuditChainEntry extends AuditHashPayload {
  hash: string;
}

export interface AuditVerifyResult {
  valid: boolean;
  checked: number;
  brokenAtSeq: number | null;
  reason: string | null;
}

export function canonicalJson(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const pairs = Object.keys(obj).sort()
      .filter((k) => obj[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`);
    return `{${pairs.join(',')}}`;
  }
  return JSON.stringify(value);
}

export function computeAuditHash(p: AuditHashPayload): string {
  const ts = p.createdAt instanceof Date ? p.createdAt.toISOString() : new Date(p.createdAt).toISOString();
  const norm = {
    chainSeq: p.chainSeq, prevHash: p.prevHash, actorUserId: p.actorUserId ?? null,
    actorProfile: p.actorProfile ?? null, actorCtId: p.actorCtId ?? null,
    action: p.action, resourceType: p.resourceType, resourceId: p.resourceId ?? null,
    ctId: p.ctId ?? null, ipHash: p.ipHash ?? null, userAgent: p.userAgent ?? null,
    requestId: p.requestId ?? null, meta: p.meta ?? null, createdAt: ts,
  };
  return createHash('sha256').update(canonicalJson(norm)).digest('hex');
}

export function verifyAuditChain(entries: readonly AuditChainEntry[]): AuditVerifyResult {
  if (entries.length === 0) return { valid: true, checked: 0, brokenAtSeq: null, reason: null };
  const sorted = [...entries].sort((a, b) => a.chainSeq - b.chainSeq);
  let expectedPrev = sorted[0].chainSeq === 1 ? GENESIS_HASH : sorted[0].prevHash;
  for (let i = 0; i < sorted.length; i += 1) {
    const entry = sorted[i];
    if (i > 0 && entry.chainSeq !== sorted[i - 1].chainSeq + 1) {
      return { valid: false, checked: i, brokenAtSeq: entry.chainSeq, reason: 'SEQUENCE_GAP' };
    }
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, checked: i, brokenAtSeq: entry.chainSeq, reason: 'PREV_HASH_MISMATCH' };
    }
    if (entry.hash !== computeAuditHash(entry)) {
      return { valid: false, checked: i, brokenAtSeq: entry.chainSeq, reason: 'HASH_MISMATCH' };
    }
    expectedPrev = entry.hash;
  }
  return { valid: true, checked: sorted.length, brokenAtSeq: null, reason: null };
}
