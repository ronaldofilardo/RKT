import { getTipoOptions, getGolpeOptions, getDirecaoOptions } from '../point-details-logic';

describe('point-details-logic - options', () => {
  describe('getTipoOptions', () => {
    it('sacador na devolucao retorna apenas erros', () => {
      expect(getTipoOptions('sacador', 'devolucao')).toEqual(['erro_nao_forcado', 'erro_forcado']);
    });

    it('devolvedor na devolucao: simples retorna winner; duplas retorna winner e erro_forcado', () => {
      expect(getTipoOptions('devolvedor', 'devolucao')).toEqual(['winner']);
      expect(getTipoOptions('devolvedor', 'devolucao', true)).toEqual(['winner', 'erro_forcado']);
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
});
