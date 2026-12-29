import {
  hasPlayerIdConflict,
  replacePlayerIdDeep,
  replacePlayerIdInJsonString,
} from '../rewrite-match-player-id';

describe('rewrite-match-player-id', () => {
  it('detecta auto-colisão quando sourceId e targetId estão na mesma partida', () => {
    expect(hasPlayerIdConflict({ player1Id: 'p-src', player2Id: 'p-tgt' }, 'p-src', 'p-tgt')).toBe(true);
    expect(
      hasPlayerIdConflict(
        { player1Id: 'p-a', player2Id: 'p-b', player1PartnerId: 'p-src', player2PartnerId: 'p-tgt' },
        'p-src',
        'p-tgt',
      ),
    ).toBe(true);
    expect(hasPlayerIdConflict({ player1Id: 'p-src', player2Id: 'p-other' }, 'p-src', 'p-tgt')).toBe(false);
  });

  it('reescreve doublesSetup, scoreState.history e PointLog.annotations recursivamente', () => {
    const input = {
      doublesSetup: {
        serveOrder: ['p-src', 'p-b', 'p-c', 'p-d'],
        changes: [{ receiveDeuce: { team1: 'p-src', team2: 'p-b' } }],
      },
      history: [{ winnerId: 'p-src', serverId: 'p-b', hitterId: 'p-src' }],
      keepPartial: 'prefix-p-src-suffix',
    };

    const res = replacePlayerIdDeep(input, 'p-src', 'p-tgt');

    expect(res.changed).toBe(true);
    expect(res.value).toEqual({
      doublesSetup: {
        serveOrder: ['p-tgt', 'p-b', 'p-c', 'p-d'],
        changes: [{ receiveDeuce: { team1: 'p-tgt', team2: 'p-b' } }],
      },
      history: [{ winnerId: 'p-tgt', serverId: 'p-b', hitterId: 'p-tgt' }],
      keepPartial: 'prefix-p-src-suffix',
    });
  });

  it('retorna changed=false quando sourceId não aparece no objeto', () => {
    const input = { winnerId: 'p-other', annotations: { hitterId: 'p-other' } };
    const res = replacePlayerIdDeep(input, 'p-src', 'p-tgt');
    expect(res.changed).toBe(false);
    expect(res.value).toBe(input);
  });

  it('reescreve snapshots JSON serializados como string', () => {
    const raw = JSON.stringify({ currentServerId: 'p-src', sets: [{ winner: 'p-src' }] });
    const res = replacePlayerIdInJsonString(raw, 'p-src', 'p-tgt');
    expect(res.changed).toBe(true);
    expect(JSON.parse(res.value as string)).toEqual({
      currentServerId: 'p-tgt',
      sets: [{ winner: 'p-tgt' }],
    });
  });

  it('preserva string inválida ou nula sem lançar erro', () => {
    expect(replacePlayerIdInJsonString(null, 'p-src', 'p-tgt')).toEqual({ value: null, changed: false });
    expect(replacePlayerIdInJsonString('{broken p-src', 'p-src', 'p-tgt')).toEqual({
      value: '{broken p-src',
      changed: false,
    });
  });
});
