/**
 * @jest-environment jsdom
 */

import { resolvePostMatchRedirect, extractCreatedMatchId } from '../new-match-ignore-warning.logic';

describe('resolvePostMatchRedirect (pós-criação de partida)', () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it('leva ao placar quando a partida é imediata', () => {
    expect(resolvePostMatchRedirect(null, false, 'm-1', false)).toBe('/match/m-1/scoring');
  });

  it('leva ao detalhe quando a partida é agendada para o futuro', () => {
    expect(resolvePostMatchRedirect(null, false, 'm-1', true)).toBe('/match/m-1');
  });

  it('mantém o prefixo da área ativa no destino', () => {
    const toAreaPath = (path: string) => `/ct/abc${path}`;
    expect(resolvePostMatchRedirect(toAreaPath, false, 'm-1', false)).toBe('/ct/abc/match/m-1/scoring');
    expect(resolvePostMatchRedirect(toAreaPath, false, 'm-1', true)).toBe('/ct/abc/match/m-1');
  });

  it('cai no dashboard quando não há id (ex.: partida salva offline)', () => {
    expect(resolvePostMatchRedirect(null, false, null, false)).toBe('/dashboard');
    expect(resolvePostMatchRedirect(null, false, undefined, true)).toBe('/dashboard');
  });

  it('leva ao histórico quando o registro é um cartaz/template', () => {
    expect(resolvePostMatchRedirect(null, true, 'tpl-1', false)).toBe('/historico');
  });

  it('respeita o fluxo gestor mesmo com partida criada', () => {
    sessionStorage.setItem('user_role', 'GESTOR');
    expect(resolvePostMatchRedirect(null, false, 'm-1', false)).toBe('/gestor?tab=matches');
  });
});

describe('extractCreatedMatchId', () => {
  it('lê o id do envelope { data: match } do POST', () => {
    expect(extractCreatedMatchId({ data: { id: 'm-9' } })).toBe('m-9');
  });

  it('aceita o id no topo do payload', () => {
    expect(extractCreatedMatchId({ id: 'm-10', state: 'SCHEDULED' })).toBe('m-10');
  });

  it('devolve null quando não há id', () => {
    expect(extractCreatedMatchId({})).toBeNull();
    expect(extractCreatedMatchId(null)).toBeNull();
  });
});
