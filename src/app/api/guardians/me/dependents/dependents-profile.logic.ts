export interface RawDependentProfilePlayer {
  cpf?: string | null;
  cpfLast2?: string | null;
  userId?: string | null;
  email?: string | null;
  gender?: string | null;
  dominance?: string | null;
  backhand?: string | null;
  user?: { cpf?: string | null; email?: string | null; mustChangePassword?: boolean | null } | null;
}

export interface DependentProfileFields {
  cpf: string | null;
  cpfLast2: string | null;
  hasAccount: boolean;
  mustChangePassword: boolean;
  email: string | null;
  gender: string | null;
  dominance: string | null;
  backhand: string | null;
}

export function sanitizeRealCpf(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('PLACEHOLDER_') || trimmed.startsWith('DEP_')) return null;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length === 11 ? digits : null;
}

export function sanitizeRealEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase().endsWith('@rkt.local')) return null;
  return trimmed;
}

export function mapDependentProfileFields(player: RawDependentProfilePlayer): DependentProfileFields {
  return {
    cpf: sanitizeRealCpf(player.user?.cpf) ?? sanitizeRealCpf(player.cpf),
    cpfLast2: player.cpfLast2 ?? null,
    hasAccount: Boolean(player.userId),
    mustChangePassword: Boolean(player.user?.mustChangePassword),
    email: sanitizeRealEmail(player.user?.email) ?? sanitizeRealEmail(player.email),
    gender: player.gender ?? null,
    dominance: player.dominance ?? null,
    backhand: player.backhand ?? null,
  };
}
