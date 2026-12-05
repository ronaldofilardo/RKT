import type { ClosedContextOption, SessionContextOption } from './login-contexts.logic';

export interface ClosedLoginGuardResult {
  action: 'ALLOW' | 'REQUIRE_CONTEXT' | 'BLOCK_CLUB_CLOSED';
  message?: string;
}

/**
 * Avalia se o login deve ser bloqueado ou exigir confirmação de contexto
 * quando o usuário possui clubes encerrados.
 */
export function evaluateClosedLoginGuard(opts: {
  availableContexts: SessionContextOption[];
  closedContexts: ClosedContextOption[];
  chosenContextId: string | null;
}): ClosedLoginGuardResult {
  if (opts.closedContexts.length === 0) {
    return { action: 'ALLOW' };
  }

  const clubNames = opts.closedContexts.map((c) => c.clubName).join(', ');

  if (opts.availableContexts.length === 0) {
    return {
      action: 'BLOCK_CLUB_CLOSED',
      message: `O clube ${clubNames} solicitou o encerramento da conta. O acesso para gestores e treinadores vinculados foi desativado. Fale com o suporte para mais informações.`,
    };
  }

  if (!opts.chosenContextId) {
    return { action: 'REQUIRE_CONTEXT' };
  }

  return { action: 'ALLOW' };
}
