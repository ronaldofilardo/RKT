export interface SessionContextOption {
  id: string;
  label: string;
  role: string;
  type: 'CT' | 'PARTICULAR' | 'PLATAFORMA' | 'RESPONSAVEL';
  ctId?: string | null;
}

export interface ClosedContextOption {
  ctId: string;
  clubName: string;
  decidedAt: string | null;
}

export interface LoginResponse {
  activeArea?: string | null;
  requireContext?: boolean;
  availableContexts?: SessionContextOption[];
  closedContexts?: ClosedContextOption[];
  availableAreas?: Array<{ code: string }>;
  activeContextId?: string | null;
  user: {
    id: string;
    role?: string;
    profile?: string;
    name?: string;
    email?: string;
    cpf?: string;
    mustChangePassword?: boolean;
    onboardedAt?: string | null;
  };
}

/**
 * POST /api/auth/login.
 * Extrai o I/O da página de login (R-04). Lança `Error` com a mensagem do
 * servidor quando a resposta não for ok.
 */
export async function loginRequest(payload: {
  identifier?: string;
  email?: string;
  password: string;
  contextId?: string;
}): Promise<LoginResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      message?: string;
      error?: string;
      code?: string;
      details?: { retryAfterSeconds?: number };
      data?: { message?: string; error?: string; code?: string; details?: { retryAfterSeconds?: number } };
    };
    const errorMsg =
      data.message ||
      data.data?.message ||
      data.error ||
      'Erro ao fazer login';
    const err = new Error(errorMsg) as Error & { code?: string; status?: number; retryAfterSeconds?: number };
    err.code = data.code || data.data?.code || data.error;
    err.status = res.status;
    const headerRetry = Number(res.headers.get('Retry-After'));
    const bodyRetry = data.details?.retryAfterSeconds ?? data.data?.details?.retryAfterSeconds;
    const retryAfter = Number.isFinite(headerRetry) && headerRetry > 0
      ? Math.ceil(headerRetry)
      : (typeof bodyRetry === 'number' && bodyRetry > 0 ? Math.ceil(bodyRetry) : undefined);
    if (retryAfter) err.retryAfterSeconds = retryAfter;
    throw err;
  }

  return res.json();
}
