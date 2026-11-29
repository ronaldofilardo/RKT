import {
  formReducer,
  initialForm,
  getTipoOptions,
  getGolpeOptions,
  shouldShowSubtipo1,
  shouldShowEfeito,
  shouldShowDuracao,
  getDirecaoOptions,
  getGolpeEspOptions,
  SITUACAO_OPTIONS,
  TIPO_LABELS,
  TIPO_DESCRIPTIONS,
  GOLPE_LABELS,
  SUBTIPO1_OPTIONS,
  EFEITO_OPTIONS,
  DURACAO_OPTIONS,
  DIRECAO_LABELS,
  GOLPE_ESP_LABELS,
} from '../point-details-logic';
import type { PointDetailsForm, Action, Vencedor, RallyDuration } from '../point-details-logic';

describe('point-details-logic', () => {
  describe('formReducer', () => {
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

  describe('getTipoOptions', () => {
    it('sacador na devolucao retorna apenas erros', () => {
      expect(getTipoOptions('sacador', 'devolucao')).toEqual(['erro_nao_forcado', 'erro_forcado']);
    });

    it('devolvedor na devolucao retorna apenas winner', () => {
      expect(getTipoOptions('devolvedor', 'devolucao')).toEqual(['winner']);
    });

    it('outras situacoes retornam todos os tipos', () => {
      expect(getTipoOptions('sacador', 'fundo')).toEqual(['erro_nao_forcado', 'erro_forcado', 'winner']);
      expect(getTipoOptions('devolvedor', 'passada')).toEqual(['erro_nao_forcado', 'erro_forcado', 'winner']);
    });
  });

  describe('getGolpeOptions', () => {
    it('sacador em fundo/devolucao retorna FH/BH', () => {
      expect(getGolpeOptions('sacador', 'fundo', 'winner')).toEqual(['fh', 'bh']);
      expect(getGolpeOptions('sacador', 'devolucao', 'erro_forcado')).toEqual(['fh', 'bh']);
    });

    it('sacador em passada winner: simples retorna FH/BH; duplas retorna FH/BH/voleios/smash', () => {
      expect(getGolpeOptions('sacador', 'passada', 'winner')).toEqual(['fh', 'bh']);
      expect(getGolpeOptions('sacador', 'passada', 'winner', true)).toEqual(['fh', 'bh', 'vfh', 'vbh', 'smash']);
    });

    it('passada erro_forcado retorna voleios, smash e aproachs', () => {
      expect(getGolpeOptions('sacador', 'passada', 'erro_forcado')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
      expect(getGolpeOptions('devolvedor', 'passada', 'erro_forcado')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
    });

    it('passada erro_nao_forcado retorna voleios, smash e aproachs', () => {
      expect(getGolpeOptions('sacador', 'passada', 'erro_nao_forcado')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
      expect(getGolpeOptions('devolvedor', 'passada', 'erro_nao_forcado')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
    });

    it('rede winner retorna voleios, smash e aproachs', () => {
      expect(getGolpeOptions('sacador', 'rede', 'winner')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
      expect(getGolpeOptions('devolvedor', 'rede', 'winner')).toEqual(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);
    });

    it('devolvedor em fundo/devolucao retorna FH/BH', () => {
      expect(getGolpeOptions('devolvedor', 'fundo', 'winner')).toEqual(['fh', 'bh']);
      expect(getGolpeOptions('devolvedor', 'devolucao', 'erro_forcado')).toEqual(['fh', 'bh']);
    });

    it('padrao em rede com erro: simples retorna FH/BH; duplas retorna FH/BH/voleios/smash', () => {
      expect(getGolpeOptions('sacador', 'rede', 'erro_forcado')).toEqual(['fh', 'bh']);
      expect(getGolpeOptions('sacador', 'rede', 'erro_forcado', true)).toEqual(['fh', 'bh', 'vfh', 'vbh', 'smash']);
    });
  });

  describe('shouldShowSubtipo1', () => {
    it('somente sacador, rede, erro-forcado (nao winner)', () => {
      expect(shouldShowSubtipo1('sacador', 'rede', 'erro_forcado')).toBe(true);
      expect(shouldShowSubtipo1('sacador', 'rede', 'winner')).toBe(false);
      expect(shouldShowSubtipo1('devolvedor', 'rede', 'erro_forcado')).toBe(false);
      expect(shouldShowSubtipo1('sacador', 'fundo', 'erro_forcado')).toBe(false);
    });
  });

  describe('shouldShowEfeito', () => {
    it('esconde efeito em passada erro e rede winner sem aproach', () => {
      expect(shouldShowEfeito('sacador', 'passada', 'erro_forcado', false, false)).toBe(false);
      expect(shouldShowEfeito('devolvedor', 'rede', 'winner', false, false)).toBe(false);
      expect(shouldShowEfeito('devolvedor', 'rede', 'winner', false, false, 'vfh')).toBe(false);
      expect(shouldShowEfeito('sacador', 'fundo', 'winner', false, false)).toBe(true);
    });

    it('exibe efeito em rede winner quando o golpe selecionado for aproach', () => {
      expect(shouldShowEfeito('sacador', 'rede', 'winner', false, false, 'approach_fh')).toBe(true);
      expect(shouldShowEfeito('devolvedor', 'rede', 'winner', false, false, 'approach_bh')).toBe(true);
    });
  });

  describe('shouldShowDuracao', () => {
    it('retorna true quando golpe esta selecionado (situacao != devolucao)', () => {
      expect(shouldShowDuracao('fundo', 'fh')).toBe(true);
      expect(shouldShowDuracao('fundo', 'bh')).toBe(true);
      expect(shouldShowDuracao('rede', 'vfh')).toBe(true);
      expect(shouldShowDuracao('rede', 'vbh')).toBe(true);
      expect(shouldShowDuracao('passada', 'smash')).toBe(true);
    });

    it('retorna false quando golpe e null', () => {
      expect(shouldShowDuracao('fundo', null)).toBe(false);
    });

    it('retorna false para devolucao mesmo com golpe selecionado', () => {
      expect(shouldShowDuracao('devolucao', 'fh')).toBe(false);
      expect(shouldShowDuracao('devolucao', 'bh')).toBe(false);
    });

    it('retorna true para outras situacoes com golpe selecionado', () => {
      expect(shouldShowDuracao('fundo', 'fh')).toBe(true);
      expect(shouldShowDuracao('rede', 'vfh')).toBe(true);
      expect(shouldShowDuracao('passada', 'fh')).toBe(true);
    });

    it('retorna false quando subtipo1 é devolucao_saque (ponto terminou na devolução do saque)', () => {
      expect(shouldShowDuracao('rede', 'fh', 'devolucao_saque')).toBe(false);
      expect(shouldShowDuracao('rede', 'vbh', 'devolucao_saque')).toBe(false);
    });

    it('retorna true quando subtipo1 é passing_shot (rally pode ter qualquer duração)', () => {
      expect(shouldShowDuracao('rede', 'fh', 'passing_shot')).toBe(true);
    });
  });

  describe('DURACAO_OPTIONS', () => {
    it('deve ter 2 opcoes de duracao (5-8 bolas e +9 bolas)', () => {
      expect(DURACAO_OPTIONS).toHaveLength(2);
      expect(DURACAO_OPTIONS.map(o => o.value)).toEqual(['opcao_2', 'opcao_3']);
    });

    it('deve ter labels corretos', () => {
      expect(DURACAO_OPTIONS[0].label).toBe('5-8 bolas');
      expect(DURACAO_OPTIONS[1].label).toBe('+9 bolas');
    });
  });

  describe('getDirecaoOptions', () => {
    it('slice retorna apenas 3 opcoes', () => {
      expect(getDirecaoOptions('slice', 'fundo', 'winner')).toEqual(['cruzada', 'paralela', 'centro']);
    });

    it('passada erro e rede winner retornam 3 opcoes', () => {
      expect(getDirecaoOptions(null, 'passada', 'erro_forcado')).toEqual(['cruzada', 'paralela', 'centro']);
      expect(getDirecaoOptions(null, 'rede', 'winner')).toEqual(['cruzada', 'paralela', 'centro']);
    });

    it('padrao retorna 5 opcoes', () => {
      expect(getDirecaoOptions('topspin', 'fundo', 'winner')).toEqual([
        'cruzada',
        'paralela',
        'centro',
        'inside_out',
        'inside_in',
      ]);
    });
  });

  describe('getGolpeEspOptions', () => {
    it('smash nunca tem golpe especial', () => {
      expect(getGolpeEspOptions('smash', null, 'sacador', 'fundo', 'winner', null, null)).toEqual([]);
    });

    it('flat nunca tem golpe especial', () => {
      expect(getGolpeEspOptions('fh', 'flat', 'sacador', 'fundo', 'winner', null, null)).toEqual([]);
    });

    it('slice tem lob e drop', () => {
      expect(getGolpeEspOptions('fh', 'slice', 'sacador', 'fundo', 'winner', null, null)).toEqual(['lob', 'drop_shot']);
      expect(getGolpeEspOptions('vfh', 'slice', 'devolvedor', 'fundo', 'winner', null, null)).toEqual(['lob', 'drop_shot']);
    });

    it('devolvedor com vbh/vfh sem efeito tem 3 opcoes', () => {
      expect(getGolpeEspOptions('vbh', null, 'devolvedor', 'fundo', 'winner', null, null)).toEqual([
        'drop_shot',
        'bate_pronto',
        'swing_volley',
      ]);
    });

    it('sacador em passada + erro tem 3 opcoes de voleio (sem lob) — comportamento final da cascata antiga', () => {
      expect(getGolpeEspOptions('vbh', null, 'sacador', 'passada', 'erro_forcado', null, null)).toEqual([
        'drop_shot',
        'bate_pronto',
        'swing_volley',
      ]);
      expect(getGolpeEspOptions('vfh', null, 'sacador', 'passada', 'erro_nao_forcado', null, 'cruzada')).toEqual([
        'drop_shot',
        'bate_pronto',
        'swing_volley',
      ]);
    });

    it('sacador em rede + winner mantem 4 opcoes (com lob)', () => {
      expect(getGolpeEspOptions('vbh', null, 'sacador', 'rede', 'winner', null, null)).toEqual([
        'lob',
        'drop_shot',
        'bate_pronto',
        'swing_volley',
      ]);
    });

    it('topspin winner tem apenas lob', () => {
      expect(getGolpeEspOptions('fh', 'topspin', 'sacador', 'fundo', 'winner', null, null)).toEqual(['lob']);
    });

    it('topspin devolvedor fundo nao tem opcoes', () => {
      expect(getGolpeEspOptions('fh', 'topspin', 'devolvedor', 'fundo', 'erro_forcado', null, null)).toEqual([]);
    });

    it('sacador fundo topspin tem 2 opcoes', () => {
      expect(getGolpeEspOptions('fh', 'topspin', 'sacador', 'fundo', 'erro_forcado', null, null)).toEqual([
        'lob',
        'bate_pronto',
      ]);
    });
  });

  describe('labels e options', () => {
    it('SITUACAO_OPTIONS deve conter opcoes incluindo saque', () => {
      expect(SITUACAO_OPTIONS).toHaveLength(5);
      expect(SITUACAO_OPTIONS.map(o => o.value)).toEqual(['saque', 'devolucao', 'fundo', 'passada', 'rede']);
    });

    it('TIPO_LABELS deve mapear todos os tipos', () => {
      expect(TIPO_LABELS.winner).toBe('Winner');
      expect(TIPO_LABELS.erro_nao_forcado).toBe('Erro Não Forçado');
      expect(TIPO_LABELS.erro_forcado).toBe('Erro Forçado');
      expect(TIPO_LABELS.dupla_falta).toBe('Dupla Falta');
    });

    it('TIPO_DESCRIPTIONS deve ter descricao para cada tipo', () => {
      expect(TIPO_DESCRIPTIONS.winner).toContain('bola ganhadora');
      expect(TIPO_DESCRIPTIONS.erro_nao_forcado).toContain('pressão');
      expect(TIPO_DESCRIPTIONS.erro_forcado).toContain('pressão');
      expect(TIPO_DESCRIPTIONS.dupla_falta).toContain('Dupla falta');
    });

    it('GOLPE_LABELS deve mapear todos os golpes', () => {
      expect(GOLPE_LABELS.fh).toBe('Forehand (FH)');
      expect(GOLPE_LABELS.bh).toBe('Backhand (BH)');
      expect(GOLPE_LABELS.vfh).toBe('Voleio FH');
      expect(GOLPE_LABELS.vbh).toBe('Voleio BH');
      expect(GOLPE_LABELS.smash).toBe('Smash');
      expect(GOLPE_LABELS.approach_fh).toBe('Aproach FH');
      expect(GOLPE_LABELS.approach_bh).toBe('Aproach BH');
    });

    it('SUBTIPO1_OPTIONS deve ter 2 opcoes', () => {
      expect(SUBTIPO1_OPTIONS).toHaveLength(2);
    });

    it('EFEITO_OPTIONS deve ter 3 opcoes', () => {
      expect(EFEITO_OPTIONS.map(o => o.value)).toEqual(['topspin', 'slice', 'flat']);
    });

    it('DIRECAO_LABELS deve mapear todas as direcoes', () => {
      expect(DIRECAO_LABELS.cruzada).toBe('Cruzada');
      expect(DIRECAO_LABELS.paralela).toBe('Paralela');
      expect(DIRECAO_LABELS.centro).toBe('Centro');
      expect(DIRECAO_LABELS.inside_out).toBe('Inside-out');
      expect(DIRECAO_LABELS.inside_in).toBe('Inside-in');
    });

    it('GOLPE_ESP_LABELS deve mapear todos os golpes especiais', () => {
      expect(GOLPE_ESP_LABELS.lob).toBe('Lob');
      expect(GOLPE_ESP_LABELS.drop_shot).toBe('Drop Shot');
      expect(GOLPE_ESP_LABELS.bate_pronto).toBe('Bate-pronto');
      expect(GOLPE_ESP_LABELS.swing_volley).toBe('Swing Volley');
    });
  });

  describe('situacao saque (vencedor sacando / erro do devolvedor)', () => {
    it('getTipoOptions retorna apenas erros', () => {
      expect(getTipoOptions('sacador', 'saque')).toEqual(['erro_nao_forcado', 'erro_forcado']);
    });

    it('getGolpeOptions retorna fh e bh', () => {
      expect(getGolpeOptions('sacador', 'saque', 'erro_forcado')).toEqual(['fh', 'bh']);
      expect(getGolpeOptions('sacador', 'saque', 'erro_nao_forcado')).toEqual(['fh', 'bh']);
    });

    it('shouldShowDuracao retorna false', () => {
      expect(shouldShowDuracao('saque', 'fh')).toBe(false);
      expect(shouldShowDuracao('saque', 'bh')).toBe(false);
    });

    it('getGolpeEspOptions suprime bate_pronto em topspin', () => {
      expect(getGolpeEspOptions('fh', 'topspin', 'sacador', 'saque', 'erro_forcado', null, 'cruzada')).toEqual(['lob']);
    });
  });
});
