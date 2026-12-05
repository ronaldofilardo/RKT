import { isIP } from 'node:net';
import { hashIdentifier, hashIp } from '../../src/lib/hash-ip';

export interface RehashResult {
  changed: boolean;
  nextValue: string | null;
}

export interface AuditSanitizeResult {
  changed: boolean;
  nextResourceId: string | null;
  nextMeta: Record<string, unknown> | null;
}

export function decodeLegacyBase64Ip(value: string): string | null {
  if (!value || value.startsWith('v2:') || /^[a-f0-9]{64}$/i.test(value)) return null;
  const decoded = Buffer.from(value, 'base64').toString('utf8');
  if (Buffer.from(decoded, 'utf8').toString('base64') !== value) return null;
  const first = decoded.split(',')[0]?.trim() ?? '';
  if (first === 'local' || first === 'unknown' || isIP(first) !== 0) return first;
  return null;
}

export function rehashLegacyIpValue(value: string | null): RehashResult {
  if (!value || value.startsWith('v2:')) return { changed: false, nextValue: value ?? null };
  const decoded = decodeLegacyBase64Ip(value);
  if (!decoded) return { changed: false, nextValue: value };
  if (decoded === 'local' || decoded === 'unknown') return { changed: true, nextValue: null };
  return { changed: true, nextValue: hashIp(decoded) };
}

export function sanitizeLegacyAuditRow(
  action: string,
  resourceId: string | null,
  meta: unknown,
): AuditSanitizeResult {
  const obj = meta && typeof meta === 'object' && !Array.isArray(meta)
    ? { ...(meta as Record<string, unknown>) }
    : null;

  if (action === 'LOGIN_FAILED') {
    const hasPiiMeta = Boolean(obj && ('ip' in obj || 'identifier' in obj));
    if (!hasPiiMeta && resourceId === null) return { changed: false, nextResourceId: resourceId, nextMeta: obj };
    const nextMeta: Record<string, unknown> = obj ? { ...obj } : {};
    if (typeof nextMeta.identifier === 'string' && !nextMeta.identifierHash) {
      nextMeta.identifierHash = hashIdentifier(nextMeta.identifier);
    }
    delete nextMeta.identifier;
    delete nextMeta.ip;
    return { changed: true, nextResourceId: null, nextMeta };
  }

  if (action === 'PASSWORD_RESET_TOKEN_ISSUED' && obj && 'targetEmail' in obj) {
    delete obj.targetEmail;
    return { changed: true, nextResourceId: resourceId, nextMeta: Object.keys(obj).length > 0 ? obj : null };
  }

  return { changed: false, nextResourceId: resourceId, nextMeta: obj };
}
