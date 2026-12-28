import { resolveBillingBarCopy } from '../billing-bar-copy.logic';
import type { BillingAccountState } from '@/types/billing';

const base: BillingAccountState = {
  status: 'FREE_TRIAL', target: 'ATLETA_INDEPENDENTE', planId: null,
  matchesUsed: 1, matchesLimit: 3, daysRemaining: null, daysLimit: null,
  canCreateMatch: true, canAddAthletes: true, message: '',
};

describe('resolveBillingBarCopy', () => {
  it('trata PAST_DUE e INACTIVE corretamente sem mostrar contador 0/3', () => {
    const pastDue = resolveBillingBarCopy({ ...base, status: 'PAST_DUE' });
    expect(pastDue.badgeText).toBe('Pagamento Pendente');
    const inactive = resolveBillingBarCopy({ ...base, status: 'INACTIVE' });
    expect(inactive.badgeText).toBe('Conta Inativa');
  });

  it('oculta botão de assinar para TREINADOR_CLUBE expirado e orienta falar com gestor', () => {
    const res = resolveBillingBarCopy({ ...base, status: 'EXPIRED', target: 'GESTOR_CT' }, 'TREINADOR_CLUBE');
    expect(res.showCta).toBe(false);
    expect(res.message).toContain('gestor');
  });

  it('exibe prefixo de clube encerrado, expirado ou treinador cancelado na conta pessoal do atleta', () => {
    const clubClosed = resolveBillingBarCopy({ ...base, linkedEntityNotice: 'CLUB_CLOSED', linkedEntityName: 'Clube X' });
    expect(clubClosed.message).toContain('Clube X encerrou a conta');
    const clubExpired = resolveBillingBarCopy({ ...base, linkedEntityNotice: 'CLUB_EXPIRED', linkedEntityName: 'Clube Y' });
    expect(clubExpired.message).toContain('Clube Y expirou');
    const coachCanceled = resolveBillingBarCopy({ ...base, linkedEntityNotice: 'COACH_CANCELED', linkedEntityName: 'Carlos' });
    expect(coachCanceled.message).toContain('Carlos cancelou o plano');
  });

  it('exibe copy unificada no último acesso gratuito de CT', () => {
    const ctLastDay = resolveBillingBarCopy({
      ...base,
      status: 'LAST_FREE',
      target: 'GESTOR_CT',
      daysRemaining: 1,
      daysLimit: 30,
      matchesLimit: 3,
    });
    expect(ctLastDay.badgeText).toBe('Último Acesso Livre');
    expect(ctLastDay.message).toContain('Último acesso gratuito');
    expect(ctLastDay.message).toContain('60 dias no total');
  });
});
