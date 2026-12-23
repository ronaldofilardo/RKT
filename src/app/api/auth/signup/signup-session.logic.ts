import { NextResponse } from 'next/server';
import { generateLoginToken } from '@/app/api/auth/login/login-token-logic';
import { applyLoginCookies } from '@/app/api/auth/login/login-response.logic';

interface SessionUser {
  id: string;
  name: string;
  sessionVersion: number;
}

interface SignupSessionExtra {
  accessMode: string;
  playerId: string;
}

interface SignupSessionParams {
  userId: string;
  sessionVersion?: number;
  membershipKind?: string | null;
  contextId?: string | null;
  activeArea: string;
  activeCtId?: string | null;
}

export async function issueSignupSession(
  response: NextResponse,
  params: SignupSessionParams,
): Promise<void> {
  const token = await generateLoginToken(
    params.userId,
    'ANNOTATOR',
    params.sessionVersion ?? 0,
    false,
    null,
    params.membershipKind ?? null,
    params.contextId ?? null,
    params.activeArea,
    params.activeCtId ?? null,
  );
  applyLoginCookies(response, token, false);
}

/**
 * Emite a sessão do responsável recém-criado (claim `ax: RESPONSAVEL`, mesmo
 * formato do login guardian) e devolve 201 com cookies — o front segue
 * direto para `/responsavel` sem passar pelo `/login`.
 */
export async function respondGuardianSignup(
  user: SessionUser,
  extra: SignupSessionExtra,
): Promise<NextResponse> {
  const response = NextResponse.json(
    { id: user.id, name: user.name, role: 'RESPONSAVEL', redirect: '/responsavel', ...extra },
    { status: 201 },
  );
  await issueSignupSession(response, {
    userId: user.id,
    sessionVersion: user.sessionVersion,
    activeArea: 'RESPONSAVEL',
  });
  return response;
}
