import {
  formReducer,
  initialForm,
  getTipoOptions,
  shouldShowSubtipo1,
  shouldShowDuracao,
  shouldShowEfeito,
  getDirecaoOptions,
  getGolpeEspOptions,
} from '@/components/scoring/point-details-logic';

describe('PointDetailsModal — formReducer e regras de cascata', () => {
  it('resets subsequent fields when situacao changes', () => {
    const state = formReducer(
      { ...initialForm, situacao: 'fundo', tipo: 'winner', golpe: 'fh', efeito: 'topspin' },
      { type: 'SET_SITUACAO', value: 'devolucao' },
    );
    expect(state).toMatchObject({ situacao: 'devolucao', tipo: null, golpe: null, efeito: null });
  });

  it('resets subsequent fields when tipo, golpe, efeito or direcao changes', () => {
    const base = { ...initialForm, situacao: 'fundo' as const, tipo: 'winner' as const, golpe: 'fh' as const, efeito: 'topspin' as const, direcao: 'cruzada' as const, golpeEsp: 'lob' as const };
    expect(formReducer(base, { type: 'SET_TIPO', value: 'erro_nao_forcado' })).toMatchObject({ tipo: 'erro_nao_forcado', golpe: null, efeito: null });
    expect(formReducer(base, { type: 'SET_GOLPE', value: 'bh' })).toMatchObject({ golpe: 'bh', efeito: null });
    expect(formReducer(base, { type: 'SET_EFEITO', value: 'slice' })).toMatchObject({ efeito: 'slice', direcao: null, golpeEsp: null });
    expect(formReducer(base, { type: 'SET_DIRECAO', value: 'paralela' })).toMatchObject({ direcao: 'paralela', golpeEsp: null });
    expect(formReducer(base, { type: 'RESET' })).toEqual(initialForm);
  });

  it('getTipoOptions e shouldShowSubtipo1 retornam regras esperadas', () => {
    expect(getTipoOptions('devolvedor', 'devolucao')).toEqual(['winner']);
    expect(getTipoOptions('sacador', 'devolucao')).toEqual(['erro_nao_forcado', 'erro_forcado']);
    expect(shouldShowSubtipo1('sacador', 'rede', 'erro_nao_forcado')).toBe(true);
    expect(shouldShowSubtipo1('sacador', 'rede', 'winner')).toBe(false);
    expect(shouldShowSubtipo1('devolvedor', 'rede', 'erro_nao_forcado')).toBe(false);
  });

  it('shouldShowDuracao e shouldShowEfeito retornam regras esperadas', () => {
    expect(shouldShowDuracao('devolucao', 'fh')).toBe(false);
    expect(shouldShowDuracao('fundo', 'fh')).toBe(true);
    expect(shouldShowDuracao('rede', 'fh', 'devolucao_saque')).toBe(false);
    expect(shouldShowDuracao('rede', 'fh', 'passing_shot')).toBe(true);
    expect(shouldShowEfeito('devolvedor', 'passada', 'erro_nao_forcado', false, false)).toBe(false);
    expect(shouldShowEfeito('sacador', 'rede', 'winner', false, false)).toBe(false);
    expect(shouldShowEfeito('devolvedor', 'fundo', 'winner', false, false)).toBe(true);
  });

  it('getDirecaoOptions e getGolpeEspOptions retornam conjuntos esperados', () => {
    expect(getDirecaoOptions('slice', 'fundo', 'winner')).toEqual(['cruzada', 'paralela', 'centro']);
    expect(getGolpeEspOptions('fh', 'slice', 'devolvedor', 'fundo', 'winner', null, 'cruzada')).toEqual(expect.arrayContaining(['lob', 'drop_shot']));
    expect(getGolpeEspOptions('fh', 'flat', 'devolvedor', 'fundo', 'winner', null, 'cruzada')).toEqual([]);
    expect(getGolpeEspOptions('smash', 'topspin', 'devolvedor', 'fundo', 'winner', null, 'cruzada')).toEqual([]);
  });
});
