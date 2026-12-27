import { formReducer, initialForm } from '../point-details-logic';
import type { PointDetailsForm } from '../point-details-logic';

describe('point-details-logic - formReducer', () => {
  it('deve retornar initialForm no RESET', () => {
    const dirty: PointDetailsForm = { ...initialForm, situacao: 'fundo' };
    const next = formReducer(dirty, { type: 'RESET' });
    expect(next).toEqual(initialForm);
  });

  it('deve limpar cascata ao mudar tipo', () => {
    const state: PointDetailsForm = {
      ...initialForm,
      situacao: 'fundo',
      tipo: 'winner',
      golpe: 'fh',
      subtipo1: 'passing_shot',
      subtipo2: 'out',
      efeito: 'topspin',
      duracao: 'opcao_1',
      direcao: 'cruzada',
      golpeEsp: 'lob',
    };
    const next = formReducer(state, { type: 'SET_TIPO', value: 'erro_forcado' });
    expect(next.tipo).toBe('erro_forcado');
    expect(next.golpe).toBeNull();
    expect(next.subtipo1).toBeNull();
    expect(next.subtipo2).toBeNull();
    expect(next.efeito).toBeNull();
    expect(next.duracao).toBeNull();
    expect(next.direcao).toBeNull();
    expect(next.golpeEsp).toBeNull();
  });

  it('deve preservar subtipos, efeito, direcao e golpeEsp ao SET_DURACAO', () => {
    const state: PointDetailsForm = {
      ...initialForm,
      situacao: 'fundo',
      tipo: 'winner',
      golpe: 'fh',
      subtipo1: 'passing_shot',
      subtipo2: 'out',
      efeito: 'topspin',
      duracao: null,
      direcao: 'cruzada',
      golpeEsp: 'lob',
    };
    const next = formReducer(state, { type: 'SET_DURACAO', value: 'opcao_2' });
    expect(next.duracao).toBe('opcao_2');
    expect(next.subtipo1).toBe('passing_shot');
    expect(next.subtipo2).toBe('out');
    expect(next.efeito).toBe('topspin');
    expect(next.direcao).toBe('cruzada');
    expect(next.golpeEsp).toBe('lob');
  });

  it('deve limpar duracao ao trocar subtipo1 para devolucao_saque (seção escondida, valor stale)', () => {
    const state: PointDetailsForm = {
      ...initialForm,
      situacao: 'rede',
      tipo: 'erro_nao_forcado',
      golpe: 'fh',
      subtipo1: 'passing_shot',
      duracao: 'opcao_1',
    };
    const next = formReducer(state, { type: 'SET_SUBTIPO1', value: 'devolucao_saque' });
    expect(next.subtipo1).toBe('devolucao_saque');
    expect(next.duracao).toBeNull();
  });

  it('deve preservar duracao ao trocar subtipo1 para passing_shot (rally pode ter qualquer duração)', () => {
    const state: PointDetailsForm = {
      ...initialForm,
      situacao: 'rede',
      tipo: 'erro_nao_forcado',
      golpe: 'fh',
      subtipo1: 'devolucao_saque',
      duracao: 'opcao_2',
    };
    const next = formReducer(state, { type: 'SET_SUBTIPO1', value: 'passing_shot' });
    expect(next.subtipo1).toBe('passing_shot');
    expect(next.duracao).toBe('opcao_2');
  });
});
