import { deriveAdminUserAccessStatus, type AccessStatusSource, type AdminUserAccessStatus } from './admin-user-access-status.logic';

export interface UserAccessData extends AccessStatusSource {
  id: string; name: string; email: string; cpf?: string | null; role: string;
  club?: string | null; billingExempt?: boolean; createdAt: Date | string;
  canOperate?: boolean; guardianLinks?: Array<{ id: string }> | null;
}

export interface FormattedAdminUser {
  id: string; name: string; email: string; cpf: string; role: string; profile: string; club: string;
  isActive: boolean; billingExempt: boolean; isGuardian: boolean; hasParticularCoach: boolean;
  accessStatus: AdminUserAccessStatus; accessStatusDetail: string | null; createdAt: string;
}

function membershipProfileLabel(active: NonNullable<UserAccessData['memberships']>): string | null {
  if (active.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'ADMIN')) return 'ADMIN';
  if (active.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'SUPORTE')) return 'Suporte';
  if (active.some((m) => m.kind === 'GESTOR')) return 'Responsavel/gestor de clube';
  const coach = active.find((m) => m.kind === 'TREINADOR');
  return coach ? (coach.ct ? 'Treinador de clube' : 'Treinador particular') : null;
}

export function deriveUserProfile(user: UserAccessData): string {
  if (user.role === 'ADMIN') return 'ADMIN';
  const active = (user.memberships || []).filter((m) => m.status === 'ACTIVE');
  const fromMem = membershipProfileLabel(active);
  if (fromMem) return fromMem;
  if (user.athleteProfile) {
    const activeCts = (user.athleteProfile.playerCts || []).filter((pc) => pc.status === 'ACTIVE');
    return activeCts.length > 0 || user.athleteProfile.club ? 'vinculado' : 'Atleta independente';
  }
  if ((user.coachAthleteLinks?.length ?? 0) > 0) return 'Treinador particular';
  return (user.guardianLinks?.length ?? 0) > 0 ? 'Responsável' : 'Anotador';
}

export function deriveUserClub(user: UserAccessData): string {
  const active = (user.memberships || []).filter((m) => m.status === 'ACTIVE');
  const gestor = active.find((m) => m.kind === 'GESTOR' && m.ct?.name);
  if (gestor?.ct?.name) return gestor.ct.name;
  const coach = active.find((m) => m.kind === 'TREINADOR' && m.ct?.name);
  if (coach?.ct?.name) return coach.ct.name;
  if (user.athleteProfile) {
    const activeCts = (user.athleteProfile.playerCts || []).filter((pc) => pc.status === 'ACTIVE' && pc.ct?.name);
    if (activeCts.length > 0) return activeCts.map((pc) => pc.ct!.name).join(', ');
    if (user.athleteProfile.club) return user.athleteProfile.club;
  }
  return user.role === 'ADMIN' && user.club ? user.club : '-';
}

export function formatAdminUser(user: UserAccessData): FormattedAdminUser {
  const active = (user.memberships || []).filter((m) => m.status === 'ACTIVE');
  const hasParticularCoach = active.some((m) => m.kind === 'TREINADOR' && !m.ctId) || (user.coachAthleteLinks?.length ?? 0) > 0;
  const { accessStatus, accessStatusDetail } = deriveAdminUserAccessStatus(user);
  return {
    id: user.id, name: user.name, email: user.email, cpf: user.cpf || '-', role: user.role,
    profile: deriveUserProfile(user), club: deriveUserClub(user), isActive: user.isActive,
    billingExempt: Boolean(user.billingExempt), isGuardian: (user.guardianLinks?.length ?? 0) > 0,
    hasParticularCoach, accessStatus, accessStatusDetail,
    createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : String(user.createdAt),
  };
}
