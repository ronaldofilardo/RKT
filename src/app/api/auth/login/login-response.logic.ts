import { NextResponse } from 'next/server';
import type { AreaCode } from '@/core/access/areas';
import type { SessionContextOption } from './login-contexts.logic';

// Área efetiva do contexto escolhido no login (usada no claim JWT `ax`).
export function resolveLoginArea(
  chosenContext: SessionContextOption | undefined,
  extra?: { isGuardian?: boolean; isAthlete?: boolean; userRole?: string },
): AreaCode | undefined {
  if (!chosenContext) {
    if (extra?.userRole === 'RESPONSAVEL' || (extra?.isGuardian && !extra?.isAthlete)) return 'RESPONSAVEL';
    return undefined;
  }
  if (chosenContext.role === 'ATLETA') return 'ATLETA';
  if (chosenContext.type === 'PARTICULAR') return 'TREINADOR_AVULSO';
  if (chosenContext.type === 'RESPONSAVEL' || chosenContext.id === 'RESPONSAVEL') return 'RESPONSAVEL';
  if (chosenContext.type === 'CT') {
    if (chosenContext.role === 'GESTOR') return 'GESTOR';
    if (chosenContext.role === 'TREINADOR') return 'TREINADOR_CLUBE';
  }
  return undefined;
}

// Cookies de sessão: exclusivamente `rkt_access_token` httpOnly (SB-04);
// sem maxAge quando o usuário ainda precisa trocar a senha.
export function applyLoginCookies(
  response: NextResponse,
  accessToken: string,
  mustChangePassword: boolean,
): void {
  const cookieOpts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(mustChangePassword ? {} : { maxAge: 60 * 60 * 2 }),
  };
  response.cookies.set('rkt_access_token', accessToken, cookieOpts);
}

export function buildLoginSuccessResponse(params: {
  activeArea?: string | null;
  chosenContextId: string | null;
  availableContexts: SessionContextOption[];
  availableAreas: unknown[];
  closedContexts: unknown[];
  effectiveRole: string;
  effectiveProfile: string;
  user: {
    id: string;
    name: string;
    email: string;
    cpf: string | null;
    mustChangePassword: boolean;
    onboardedAt?: Date | string | null;
  };
}) {
  const { user } = params;
  return NextResponse.json({
    activeArea: params.activeArea ?? null,
    mustChangePassword: user.mustChangePassword,
    activeContextId: params.chosenContextId,
    availableContexts: params.availableContexts,
    availableAreas: params.availableAreas,
    closedContexts: params.closedContexts,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      cpf: user.cpf,
      role: params.effectiveRole,
      profile: params.effectiveProfile,
      mustChangePassword: user.mustChangePassword,
      onboardedAt: user.onboardedAt ?? null,
    },
  });
}
