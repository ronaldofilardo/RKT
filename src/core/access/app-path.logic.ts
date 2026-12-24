import { AREA_PREFIXES, prefixForArea, type AreaCode } from './areas';

const NEUTRAL_EXACT_ROUTES = new Set([
  '/login', '/signup', '/forgot', '/trocar-senha', '/dados-pessoais',
  '/termos', '/privacidade', '/escolher-area', '/help',
]);
const NEUTRAL_PREFIX_ROUTES = ['/api/', '/matches/', '/_next/', '/favicon', '/admin', '/suporte', '/help/'];

export function isNeutralRoute(pathname: string): boolean {
  return NEUTRAL_EXACT_ROUTES.has(pathname) || NEUTRAL_PREFIX_ROUTES.some((prefix) => pathname.startsWith(prefix));
}

function splitPathAndSearch(path: string): { pathname: string; search: string } {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const queryIndex = cleanPath.indexOf('?');
  return queryIndex >= 0
    ? { pathname: cleanPath.slice(0, queryIndex), search: cleanPath.slice(queryIndex) }
    : { pathname: cleanPath, search: '' };
}

function rewriteOtherAreaPrefix(pathname: string, targetPrefix: string): string | null {
  for (const otherPrefix of Object.values(AREA_PREFIXES)) {
    if (pathname === otherPrefix) return targetPrefix;
    if (pathname.startsWith(`${otherPrefix}/`)) return `${targetPrefix}${pathname.slice(otherPrefix.length)}`;
  }
  return null;
}

export function appPath(area: AreaCode | string | null | undefined, path: string): string {
  if (!path) return '/';
  if (isNeutralRoute(path)) return path;
  if (!area) return path.startsWith('/') ? path : `/${path}`;

  const prefix = prefixForArea(area as AreaCode);
  const { pathname, search } = splitPathAndSearch(path);
  if (pathname === '/' || pathname === '/dashboard') return `${prefix}${search}`;
  if (area === 'GESTOR' && pathname === '/gestor') return `${prefix}${search}`;
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return `${pathname}${search}`;

  const rewritten = rewriteOtherAreaPrefix(pathname, prefix);
  return `${rewritten ?? `${prefix}${pathname}`}${search}`;
}
