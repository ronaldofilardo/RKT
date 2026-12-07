import { resolveActiveCtForMe } from '../me-active-ct.logic';

const ct1 = { id: 'ct-1', status: 'ACTIVE', billingExempt: true };
const ct2 = { id: 'ct-2', status: 'SUSPENDED', billingExempt: false };

const memberships = [
  { kind: 'GESTOR', ctId: 'ct-1', ct: ct1 },
  { kind: 'TREINADOR', ctId: 'ct-2', ct: ct2 },
];

describe('resolveActiveCtForMe', () => {
  test('prioriza o CT correspondente ao activeContextId mesmo quando usuário também é GESTOR de outro CT', () => {
    expect(resolveActiveCtForMe(memberships, 'ct-2', 'TREINADOR_CLUBE')).toEqual(ct2);
    expect(resolveActiveCtForMe(memberships, 'ct_ct-2', 'TREINADOR_CLUBE')).toEqual(ct2);
  });

  test('retorna null para contextos particulares ou de atleta mesmo havendo vínculo GESTOR', () => {
    expect(resolveActiveCtForMe(memberships, 'PARTICULAR', 'TREINADOR')).toBeNull();
    expect(resolveActiveCtForMe(memberships, 'ct-1', 'TREINADOR_AVULSO')).toBeNull();
    expect(resolveActiveCtForMe(memberships, 'ct-1', 'ATLETA')).toBeNull();
  });

  test('faz fallback para o CT de GESTOR apenas quando activeContextId está ausente', () => {
    expect(resolveActiveCtForMe(memberships, null, 'GESTOR')).toEqual(ct1);
    expect(resolveActiveCtForMe(memberships, undefined, undefined)).toEqual(ct1);
  });
});
