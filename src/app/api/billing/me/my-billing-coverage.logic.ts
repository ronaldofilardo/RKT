import type { BillingAccountState } from '@/types/billing';
import type { MyBillingCoverage } from './my-billing.types';

const STAFF_ROLES = new Set(['ADMIN', 'SUPORTE']);

export function resolveMyBillingCoverage(
  role: string,
  activeArea: string | null,
  activeClubName: string | null,
  billingState: BillingAccountState,
): MyBillingCoverage {
  if (STAFF_ROLES.has(role) || (activeArea && STAFF_ROLES.has(activeArea))) {
    return { kind: 'STAFF', label: 'Conta administrativa da plataforma — sem cobranças.' };
  }
  const coveredByClub = activeArea === 'TREINADOR_CLUBE' || (activeArea === 'ATLETA' && Boolean(activeClubName));
  if (coveredByClub) {
    return {
      kind: 'CLUB',
      label: activeClubName
        ? `Coberto pela academia ${activeClubName} — sem cobranças individuais.`
        : 'Coberto pela academia vinculada — sem cobranças individuais.',
      clubName: activeClubName,
    };
  }
  if (billingState.planId === 'FAMILY' && activeArea === 'ATLETA') {
    return { kind: 'FAMILY', label: 'Coberto pelo Plano Família do responsável — sem cobranças individuais.' };
  }
  if (activeArea === 'RESPONSAVEL' && !billingState.canCreateMatch && billingState.status === 'EXPIRED') {
    return { kind: 'BASIC_GUARDIAN', label: 'Conta Básica Gratuita (Supervisão ECA) — sem cobranças.' };
  }
  return { kind: 'PERSONAL', label: 'Conta individual' };
}
