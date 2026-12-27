import { shouldShowSubtipo1, shouldShowEfeito, shouldShowDuracao } from '../point-details-logic';

describe('point-details-logic - visibility', () => {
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
});
