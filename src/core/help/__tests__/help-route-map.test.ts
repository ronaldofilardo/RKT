import { resolveHelpHref } from '../help-route-map.logic';

describe('resolveHelpHref (rota → artigo da Academy)', () => {
  it.each([
    ['/match/m1/scoring', 'ANOTADOR', '/help/anotador/nova-partida'],
    ['/match/m1/report', 'TREINADOR_AVULSO', '/help/estatisticas-avancadas'],
    ['/aguardandoanotador', 'ANOTADOR', '/help/anotador/aguardando'],
    ['/gestor', 'GESTOR', '/help/gestor/visao-geral'],
    ['/responsavel', 'RESPONSAVEL', '/help/responsavel/meus-dependentes'],
    ['/atleta/clubes', 'ATLETA', '/help/atleta/clubes'],
    ['/treinador/solicitacoes', 'TREINADOR_AVULSO', '/help/treinador/solicitacoes'],
    ['/partidas-publicas', 'ESPECTADOR', '/help/espectador/partidas-publicas'],
    ['/rota-desconhecida', 'GESTOR', '/help'],
    ['/dashboard', 'ADMIN', '/help'],
    ['/dashboard', null, '/help'],
    [null, 'ANOTADOR', '/help'],
  ])('resolve (%s, %s) → %s', (pathname, area, expected) => {
    expect(resolveHelpHref(pathname, area)).toBe(expected);
  });
});
