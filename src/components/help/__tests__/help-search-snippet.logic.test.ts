import { buildSearchSnippet } from '../help-search-snippet.logic';

const LONG_TEXT =
  'Atletas Em Atletas você consulta a base de jogadores disponíveis para montar partidas e conferir os dados básicos dos participantes. ' +
  'Confirme o nome correto de cada jogador em simples ou duplas para evitar duplicidade no histórico da temporada. ' +
  'Verifique também se o vínculo com o clube ou o consentimento do responsável está ativo antes de iniciar a anotação em quadra.';

describe('buildSearchSnippet', () => {
  it('destaca o termo exato no corpo com reticências nas bordas truncadas', () => {
    const snippet = buildSearchSnippet(LONG_TEXT, 'duplas', undefined, 'Atletas');
    expect(snippet?.match).toBe('duplas');
    expect(snippet?.before.startsWith('…')).toBe(true);
    expect(snippet?.after.endsWith('…')).toBe(true);
  });

  it('ignora acentuação e caixa preservando o texto original destacado', () => {
    const sample = 'Relatórios mostram aproveitamento de pontuação e estatísticas do saque.';
    const snippet = buildSearchSnippet(sample, 'pontuacao');
    expect(snippet).toEqual({
      before: 'Relatórios mostram aproveitamento de ',
      match: 'pontuação',
      after: ' e estatísticas do saque.',
    });
  });

  it('prioriza ocorrência no corpo quando o título é repetido no início do texto', () => {
    const sample = 'Nova Partida Configure sua partida em simples ou duplas na tela inicial.';
    const snippet = buildSearchSnippet(sample, 'partida', undefined, 'Nova Partida');
    expect(snippet?.match).toBe('partida');
    expect(snippet?.before).toContain('Configure sua ');
  });

  it('usa índices fuzzy do Fuse quando não há correspondência direta', () => {
    const sample = 'Consulte o histórico de partidas e revise o tiebreak decisivo.';
    const snippet = buildSearchSnippet(sample, 'tiebrak', [[44, 51]]);
    expect(snippet?.match).toBe('tiebreak');
    expect(snippet?.after).toBe(' decisivo.');
  });

  it('retorna excerto inicial sem título duplicado quando não há match no corpo', () => {
    const sample = 'Glossário Termo técnico usado para indicar saque vencedor sem devolução.';
    const snippet = buildSearchSnippet(sample, 'inexistente', [], 'Glossário');
    expect(snippet).toEqual({
      before: 'Termo técnico usado para indicar saque vencedor sem devolução.',
      match: '',
      after: '',
    });
  });

  it('retorna null quando o texto está vazio', () => {
    expect(buildSearchSnippet('   ', 'dupla')).toBeNull();
  });

  it('cai no excerto inicial quando a query normalizada é vazia', () => {
    const sample = 'Resumo curto do artigo.';
    expect(buildSearchSnippet(sample, '   ')).toEqual({
      before: 'Resumo curto do artigo.',
      match: '',
      after: '',
    });
  });
});
