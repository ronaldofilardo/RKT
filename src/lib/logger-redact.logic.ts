const SENSITIVE_KEY_PATTERN = /(password|senha|token|secret|cookie|authorization|jwt|passphrase)/i;
const SENSITIVE_QUERY_PATTERN = /([?&](?:password|senha|currentpassword|newpassword|confirmpassword|confirm_password|pass|pwd|token)=)([^&\s]+)/gi;
const BEARER_PATTERN = /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi;
const REDACTED = '[REDACTED]';
const MAX_DEPTH = 4;

export function redactSensitiveString(value: string): string {
  return value
    .replace(SENSITIVE_QUERY_PATTERN, `$1${REDACTED}`)
    .replace(BEARER_PATTERN, `$1${REDACTED}`);
}

function redactError(err: Error): Error {
  const safeMsg = redactSensitiveString(err.message);
  const safeStack = typeof err.stack === 'string' ? redactSensitiveString(err.stack) : undefined;
  if (safeMsg === err.message && safeStack === err.stack) return err;
  const copy = new Error(safeMsg);
  copy.name = err.name;
  if (safeStack !== undefined) copy.stack = safeStack;
  return copy;
}

function redactObject(obj: Record<string, unknown>, depth: number, seen: WeakSet<object>): Record<string, unknown> {
  if (seen.has(obj)) return { _circular: true };
  seen.add(obj);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = SENSITIVE_KEY_PATTERN.test(k) ? REDACTED : redactLogValue(v, depth + 1, seen);
  }
  return out;
}

export function redactLogValue(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  if (typeof value === 'string') return redactSensitiveString(value);
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Error) return redactError(value);
  if (value instanceof Date || value instanceof RegExp) return value;
  if (depth >= MAX_DEPTH) return value;
  if (Array.isArray(value)) {
    if (seen.has(value)) return ['[Circular]'];
    seen.add(value);
    return value.map((item) => redactLogValue(item, depth + 1, seen));
  }
  return redactObject(value as Record<string, unknown>, depth, seen);
}

export function redactLogArgs(args: unknown[]): unknown[] {
  return args.map((arg) => redactLogValue(arg));
}
