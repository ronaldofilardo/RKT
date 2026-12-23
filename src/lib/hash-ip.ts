import { createHmac } from 'crypto';

const HASH_PREFIX = 'v2:';
const DEV_FALLBACK_SECRET = 'rkt-dev-ip-hash-secret';

export interface HeadersLike {
  get(name: string): string | null;
}

export function getIpHashSecret(): string {
  const configured = process.env.IP_HASH_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('IP_HASH_SECRET é obrigatório em produção.');
  }
  return DEV_FALLBACK_SECRET;
}

/**
 * Extrai o primeiro IP válido do cliente a partir dos cabeçalhos de proxy.
 */
export function extractClientIp(request: { headers: HeadersLike }): string | null {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return null;
}

function hmacSha256(value: string): string {
  const digest = createHmac('sha256', getIpHashSecret()).update(value).digest('hex');
  return `${HASH_PREFIX}${digest}`;
}

/**
 * Gera HMAC-SHA256 com prefixo `v2:` para endereço IP (LGPD).
 */
export function hashIp(ip: string | null | undefined): string | null {
  const normalized = ip?.trim();
  if (!normalized) return null;
  return hmacSha256(normalized);
}

/**
 * Gera HMAC-SHA256 normalizado (trim + lowercase) para identificadores de login.
 */
export function hashIdentifier(value: string): string {
  return hmacSha256(value.trim().toLowerCase());
}
