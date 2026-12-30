import { isPublicClientPath } from '@/contexts/auth-me-public-paths.logic';
import type { BillingAccountState } from '@/types/billing';

const EXCLUDED_PREFIXES = ['/admin', '/suporte', '/trocar-senha', '/onboarding'];

/** Retorna true quando a rota autenticada atual deve exibir o banner global de billing. */
export function isGlobalBillingBannerRoute(pathname: string | null | undefined): boolean {
  if (!pathname || isPublicClientPath(pathname)) return false;
  if (EXCLUDED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return false;
  }
  // D2=A: oculta durante a pontuação em tela cheia na quadra (/match/[id]/scoring)
  if (/^\/match\/[^/]+\/scoring(\/|$)/.test(pathname)) return false;
  return true;
}

/** Retorna true quando o estado de billing exige exibição do banner (degustação, isenção ou restrição). */
export function shouldShowBillingBanner(billing: BillingAccountState | null | undefined): boolean {
  if (!billing || billing.status === 'ACTIVE') return false;
  if (billing.status === 'EXEMPT') {
    return billing.exemptionKind === 'ACTIVE_LIMITED' || billing.exemptionKind === 'ACTIVE_RENEWING';
  }
  return true;
}
