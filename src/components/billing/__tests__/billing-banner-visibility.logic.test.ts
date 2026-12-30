import { isGlobalBillingBannerRoute, shouldShowBillingBanner } from '../billing-banner-visibility.logic';
import type { BillingAccountState } from '@/types/billing';

const base = (overrides: Partial<BillingAccountState>): BillingAccountState => ({
  status: 'FREE_TRIAL', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 0,
  matchesLimit: 3, daysRemaining: 30, daysLimit: 30, canCreateMatch: true, canAddAthletes: true, message: 'msg',
  ...overrides,
});

describe('billing-banner-visibility.logic', () => {
  test.each([
    ['/atleta', true],
    ['/atletas', true],
    ['/clube/gestor', true],
    ['/dados-pessoais', true],
    ['/match/new', true],
    ['/match/m-123/report', true],
    ['/responsavel', true],
    ['/match/m-123/scoring', false],
    ['/admin', false],
    ['/suporte', false],
    ['/suporte/financeiro', false],
    ['/login', false],
    ['/signup', false],
    ['/matches/acompanhar/m-123', false],
    ['/help', false],
    ['/', false],
  ])('isGlobalBillingBannerRoute(%s) => %s', (route, expected) => {
    expect(isGlobalBillingBannerRoute(route)).toBe(expected);
  });

  it('exibe banner para degustação, isenção limitada/renovável e estados restritos, mas oculta ACTIVE e Conta Básica', () => {
    expect(shouldShowBillingBanner(base({ status: 'FREE_TRIAL' }))).toBe(true);
    expect(shouldShowBillingBanner(base({ status: 'EXEMPT', exemptionKind: 'ACTIVE_LIMITED' }))).toBe(true);
    expect(shouldShowBillingBanner(base({ status: 'EXEMPT', exemptionKind: 'ACTIVE_RENEWING' }))).toBe(true);
    expect(shouldShowBillingBanner(base({ status: 'EXPIRED', exemptionKind: 'CYCLE_QUOTA_REACHED' }))).toBe(true);
    expect(shouldShowBillingBanner(base({ status: 'EXEMPT', exemptionKind: null }))).toBe(false);
    expect(shouldShowBillingBanner(base({ status: 'ACTIVE' }))).toBe(false);
  });
});
