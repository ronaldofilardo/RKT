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

  it('exibe copy de Último Dia de Teste no 30o dia de CT em vez de última partida livre', () => {
    const ctLastDay = resolveBillingBarCopy({
      ...base,
      status: 'LAST_FREE',
      target: 'GESTOR_CT',
      daysRemaining: 1,
      daysLimit: 30,
      matchesLimit: null,
    });
    expect(ctLastDay.badgeText).toBe('Último Dia de Teste');
    expect(ctLastDay.message).toContain('Último dia de degustação gratuita');
    expect(ctLastDay.message).not.toContain('última partida livre');
  });
});
