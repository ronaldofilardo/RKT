import { ONBOARDING_CONTENT, ONBOARDING_VARIANT_CONTENT } from '../onboarding-content';

describe('ONBOARDING_CONTENT', () => {
  it('cobre os cinco perfis principais', () => {
    expect(Object.keys(ONBOARDING_CONTENT).sort()).toEqual(
      ['ATLETA', 'ESPECTADOR', 'GESTOR', 'RESPONSAVEL', 'TREINADOR'].sort(),
    );
  });

  it.each([
    ['GESTOR', 6],
    ['TREINADOR', 6],
    ['ATLETA_AVULSO', 6],
    ['ATLETA_CLUBE_ADULTO', 5],
    ['ATLETA_CLUBE_MENOR', 4],
    ['RESPONSAVEL', 6],
    ['RESPONSAVEL_ANOTADOR', 2],
    ['ESPECTADOR', 3],
  ] as const)('tem a quantidade correta de etapas para %s', (variant, expected) => {
    const content = ONBOARDING_VARIANT_CONTENT[variant];
    expect(content.steps).toHaveLength(expected);
  });

  it('mantém pseudonimização sem iniciais para menor no tour do responsável', () => {
    const text = ONBOARDING_CONTENT.RESPONSAVEL.steps[3].highlights.join(' ');
    expect(text).toContain('Atleta #8F2A7B');
    expect(text).toContain('nunca iniciais');
  });

  it('omite Meus Clubes no tour de atleta de clube menor', () => {
    const labels = ONBOARDING_VARIANT_CONTENT.ATLETA_CLUBE_MENOR.steps.map((s) => s.title);
    expect(labels).not.toContain('Meus Clubes');
  });
});
