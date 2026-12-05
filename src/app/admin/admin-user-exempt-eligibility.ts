import type { AdminUser } from '@/services/adminClient';

const BLOCKED_PROFILES = new Set([
  'ADMIN',
  'Suporte',
  'Responsavel/gestor de clube',
]);

/**
 * Treinador particular (ou híbrido), atleta (avulso/clube/menor),
 * responsável e anotador avulso podem receber isenção individual.
 */
export function isUserExemptEligible(user: AdminUser): boolean {
  if (user.role === 'ADMIN') return false;
  if (user.profile && BLOCKED_PROFILES.has(user.profile)) return false;
  if (user.profile === 'Treinador de clube' && !user.hasParticularCoach) return false;
  return true;
}
