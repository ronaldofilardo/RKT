import {
  getTipoOptions,
  getGolpeOptions,
  shouldShowDuracao,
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

describe('point-details-logic - labels e saque', () => {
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
