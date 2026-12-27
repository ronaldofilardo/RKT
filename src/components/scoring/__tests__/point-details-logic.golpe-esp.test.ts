import { getGolpeEspOptions } from '../point-details-logic';

describe('point-details-logic - getGolpeEspOptions', () => {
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
