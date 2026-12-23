import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function getAuthToken(request: Pick<NextRequest, 'headers' | 'cookies'>) {
  const authHeader = request.headers.get('authorization');
  let bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (bearerToken === 'null' || bearerToken === 'undefined') {
    bearerToken = null;
  }
  return (
    bearerToken ??
    request.cookies.get('rkt_access_token')?.value ??
    null
  );
}

function buildAllowedHosts(host: string | null): Set<string> {
  const allowedHosts = new Set<string>();
  const addHostWithWww = (raw: string) => {
    const h = raw.trim().toLowerCase();
    if (!h) return;
    allowedHosts.add(h);
    allowedHosts.add(h.startsWith('www.') ? h.slice(4) : `www.${h}`);
  };
  const addUrlHost = (urlStr?: string) => {
    if (!urlStr) return;
    try { addHostWithWww(new URL(urlStr).host); } catch { /* ignore invalid URL */ }
  };

  addUrlHost(process.env.NEXT_PUBLIC_APP_URL);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) addHostWithWww(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (process.env.VERCEL_URL) addHostWithWww(process.env.VERCEL_URL);
  if (process.env.VERCEL_BRANCH_URL) addHostWithWww(process.env.VERCEL_BRANCH_URL);
  for (const extra of (process.env.ALLOWED_ORIGINS ?? '').split(',')) {
    if (extra.includes('://')) addUrlHost(extra);
    else if (extra.trim()) addHostWithWww(extra);
  }
  if (process.env.NODE_ENV !== 'production' || allowedHosts.size === 0) {
    if (host) allowedHosts.add(host.toLowerCase());
  }
  return allowedHosts;
}

// Fase 5: Verificação de Origem contra CSRF em Mutações de API (ignora webhooks externos)
export function enforceOriginCheck(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  if (
    !['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) ||
    !pathname.startsWith('/api/') ||
    pathname.startsWith('/api/webhooks/')
  ) {
    return null;
  }
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  let sourceUrl: URL | null = null;
  try {
    if (origin) sourceUrl = new URL(origin);
    else if (referer) sourceUrl = new URL(referer);
  } catch {
    // ste-exception R-08: `new URL` lança sobre Origin/Referer malformados.
    // Comportamento desejado: sourceUrl fica null e a checagem CSRF segue.
  }

  // Ambiente de testes locais (Jest) ou chamadas servidor-servidor que não enviam origin/referer
  // podem precisar de bypass, mas browsers sempre enviam.
  if (process.env.NODE_ENV !== 'test') {
    const allowedHosts = buildAllowedHosts(host);
    if (!sourceUrl || !allowedHosts.has(sourceUrl.host.toLowerCase())) {
      return NextResponse.json(
        { error: 'CSRF_VIOLATION', message: 'Origem da requisição não permitida' },
        { status: 403 }
      );
    }
  }
  return null;
}
