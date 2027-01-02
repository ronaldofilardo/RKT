import { mapUserFinancialStatus, type RawFinancialUserData } from '../users-financial-mapper';

function makeRaw(overrides: Partial<RawFinancialUserData> = {}): RawFinancialUserData {
  return {
    id: 'u-base',
    name: 'Usuário Base',
    email: 'base@test.com',
    cpf: null,
    role: 'ATLETA',
    createdAt: new Date('2026-01-01'),
    matchesCount: 0,
    clubName: null,
    isLinkedToPayingEntity: false,
    subscription: null,
    ...overrides,
  };
}

describe('mapUserFinancialStatus', () => {
  it('mapeia usuário com assinatura ativa corretamente', () => {
    const result = mapUserFinancialStatus(makeRaw({
      id: 'u1', name: 'Carlos Coach', email: 'carlos@test.com', cpf: '12345678900',
      role: 'TREINADOR', clubName: 'CT Central', matchesCount: 15,
      subscription: {
        id: 'sub1', planTier: 'COACH_PRO', cycle: 'MONTHLY', status: 'ACTIVE',
        createdAt: new Date('2026-01-01'), currentPeriodEnd: new Date('2026-12-31'),
        invoices: [{ billingType: 'PIX', dueDate: new Date('2026-12-31') }],
      },
    }));
    expect(result.status).toBe('ACTIVE');
    expect(result.monthlyFee).toBe(79.99);
    expect(result.billingType).toBe('PIX');
    expect(result.canCreateMatch).toBe(true);
  });

  it('mapeia usuário em degustação e expirado', () => {
    const trial = mapUserFinancialStatus(makeRaw({ id: 'u2', matchesCount: 1, createdAt: new Date() }));
    const expired = mapUserFinancialStatus(makeRaw({ id: 'u3', matchesCount: 3, createdAt: new Date() }));
    expect(trial.status).toBe('FREE_TRIAL');
    expect(trial.matchesLimit).toBe(3);
    expect(expired.status).toBe('EXPIRED');
    expect(expired.canCreateMatch).toBe(false);
  });

  it('mapeia conta encerrada (isActive false) como CLOSED sem mensalidade ou IPCA', () => {
    const result = mapUserFinancialStatus(makeRaw({
      id: 'u4', role: 'GESTOR', clubName: 'CT Fechado', isActive: false,
      subscription: { id: 'sub4', planTier: 'CT_FULL', cycle: 'MONTHLY', status: 'CANCELED', createdAt: new Date('2026-01-01') },
    }));
    expect(result.status).toBe('CLOSED');
    expect(result.planName).toBe('Conta Encerrada');
    expect(result.monthlyFee).toBe(0);
    expect(result.subscriptionId).toBeNull();
    expect(result.adjustmentUrgency).toBe('NONE');
    expect(result.canCreateMatch).toBe(false);
  });

  it('prioriza isenção (EXEMPT) mesmo com assinatura antiga CANCELED', () => {
    const result = mapUserFinancialStatus(makeRaw({
      id: 'u5', clubName: 'CT Isento', isActive: true, isBillingExempt: true, exemptionTargetType: 'CT',
      subscription: { id: 'sub5', planTier: 'CT_FULL', cycle: 'MONTHLY', status: 'CANCELED', createdAt: new Date('2026-01-01') },
    }));
    expect(result.status).toBe('EXEMPT');
    expect(result.planName).toBe('Isento (Clube)');
    expect(result.monthlyFee).toBe(0);
    expect(result.adjustmentUrgency).toBe('NONE');
    expect(result.canCreateMatch).toBe(true);
  });

  it('mapeia membro vinculado a clube pagante sem duplicar mensalidade', () => {
    const result = mapUserFinancialStatus(makeRaw({
      id: 'u6', role: 'TREINADOR', clubName: 'CT Ativo', isLinkedToClubPlan: true, isLinkedToPayingEntity: true,
    }));
    expect(result.status).toBe('ACTIVE');
    expect(result.planName).toBe('Via clube');
    expect(result.monthlyFee).toBe(0);
    expect(result.subscriptionId).toBeNull();
    expect(result.canCreateMatch).toBe(true);
  });

  it('zera mensalidade e IPCA para assinatura CANCELED e usa 30 dias para GESTOR em trial', () => {
    const canceled = mapUserFinancialStatus(makeRaw({
      id: 'u7', subscription: { id: 'sub7', planTier: 'COACH_START', cycle: 'MONTHLY', status: 'CANCELED', createdAt: new Date('2026-01-01') },
    }));
    const gestorTrial = mapUserFinancialStatus(makeRaw({
      id: 'u8', role: 'GESTOR', activeArea: 'GESTOR', activeContextId: 'ct-1', createdAt: new Date(),
    }));
    expect(canceled.status).toBe('CANCELED');
    expect(canceled.monthlyFee).toBe(0);
    expect(canceled.adjustmentUrgency).toBe('NONE');
    expect(gestorTrial.status).toBe('FREE_TRIAL');
    expect(gestorTrial.daysRemaining).toBe(30);
    expect(gestorTrial.matchesLimit).toBe(3);
  });
});
