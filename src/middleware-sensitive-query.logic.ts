import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SENSITIVE_SECRET_PARAMS = new Set([
  'password',
  'senha',
  'currentpassword',
  'newpassword',
  'confirmpassword',
  'confirm_password',
  'pass',
  'pwd',
]);

const STRIP_ALONGSIDE_SECRET_PARAMS = new Set([
  'identifier',
  'email',
  'login',
  'cpf',
]);

/**
 * Defesa contra CWE-598 (credenciais em query string GET):
 * se qualquer parâmetro de senha aparecer na URL, redireciona imediatamente (303)
 * removendo senha e identificadores, com `Cache-Control: no-store` e `Referrer-Policy: no-referrer`.
 */
export function stripSensitiveQueryRedirect(request: NextRequest): NextResponse | null {
  const searchParams = request.nextUrl?.searchParams;
  if (!searchParams) return null;

  const keys = Array.from(searchParams.keys());
  const hasSecretParam = keys.some((k) => SENSITIVE_SECRET_PARAMS.has(k.toLowerCase()));
  if (!hasSecretParam) return null;

  const cleanUrl = new URL(request.url);
  for (const key of Array.from(cleanUrl.searchParams.keys())) {
    const lower = key.toLowerCase();
    if (SENSITIVE_SECRET_PARAMS.has(lower) || STRIP_ALONGSIDE_SECRET_PARAMS.has(lower)) {
      cleanUrl.searchParams.delete(key);
    }
  }

  const res = NextResponse.redirect(cleanUrl, 303);
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}
