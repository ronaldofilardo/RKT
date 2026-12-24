export type AreaCode =
  | 'ADMIN' | 'SUPORTE' | 'GESTOR' | 'TREINADOR_CLUBE'
  | 'TREINADOR_AVULSO' | 'ATLETA' | 'ANOTADOR' | 'RESPONSAVEL';

export interface AreaOption {
  code: AreaCode; label: string; prefix: string; home: string; ctId?: string | null; ctName?: string | null;
}

export interface UserAreaDiscoveryInput {
  role?: string | null; canOperate?: boolean | null; isAdmin?: boolean; isSuporte?: boolean;
  memberships?: Array<{ kind: string; preset?: string | null; ctId?: string | null; ctName?: string | null; status?: string | null; ctStatus?: string | null }> | null;
  athlete?: { playerId: string } | null; hasParticularCoach?: boolean; isGuardian?: boolean;
}

export const AREA_PREFIXES: Record<AreaCode, string> = {
  ADMIN: '/admin', SUPORTE: '/suporte', GESTOR: '/clube/gestor', TREINADOR_CLUBE: '/clube/treinador',
  TREINADOR_AVULSO: '/treinador', ATLETA: '/atleta', ANOTADOR: '/anotador', RESPONSAVEL: '/responsavel',
};

export const prefixForArea = (code: AreaCode): string => AREA_PREFIXES[code] || '/dashboard';
export const homeForArea = (code: AreaCode): string => prefixForArea(code);

function createOption(code: AreaCode, label: string, ctId?: string | null, ctName?: string | null): AreaOption {
  const prefix = prefixForArea(code);
  return { code, label, prefix, home: prefix, ...(ctId ? { ctId, ctName } : {}) };
}

function appendMembershipAreas(areas: AreaOption[], memberships: NonNullable<UserAreaDiscoveryInput['memberships']>): void {
  for (const m of memberships) {
    if (!m.ctId) continue;
    if (m.kind === 'GESTOR') areas.push(createOption('GESTOR', `Gestão: ${m.ctName || 'Clube'}`, m.ctId, m.ctName));
    if (m.kind === 'TREINADOR') areas.push(createOption('TREINADOR_CLUBE', `Treinador: ${m.ctName || 'Clube'}`, m.ctId, m.ctName));
  }
}

export function listAreas(input: UserAreaDiscoveryInput): AreaOption[] {
  const areas: AreaOption[] = [];
  const memberships = (input.memberships || []).filter((m) => m.status !== 'SUSPENDED' && m.status !== 'ENDED' && m.ctStatus !== 'SUSPENDED');
  const hasAdmin = Boolean(input.isAdmin || input.role === 'ADMIN' || memberships.some((m) => m.preset === 'ADMIN'));
  const hasSuporte = Boolean(input.isSuporte || memberships.some((m) => m.preset === 'SUPORTE'));

  if (hasAdmin) areas.push(createOption('ADMIN', 'Administração Global'));
  if (hasSuporte) areas.push(createOption('SUPORTE', 'Suporte da Plataforma'));
  appendMembershipAreas(areas, memberships);
  if (input.hasParticularCoach || memberships.some((m) => m.kind === 'TREINADOR' && !m.ctId)) {
    areas.push(createOption('TREINADOR_AVULSO', 'Treinador Particular'));
  }
  if (input.athlete) areas.push(createOption('ATLETA', 'Painel do Atleta'));
  if (input.isGuardian) areas.push(createOption('RESPONSAVEL', 'Responsável Legal'));
  if (input.canOperate && !input.isGuardian && !hasAdmin && !hasSuporte) areas.push(createOption('ANOTADOR', 'Anotador de Partidas'));
  return areas;
}
