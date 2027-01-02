import { foldFirstFaultLogs } from '../timeline-fold-first-fault.logic';
import type { PointLogRow } from '../point-log-row.types';

function makeLog(overrides: Partial<PointLogRow>): PointLogRow {
  return {
    id: 'p1',
    winnerId: 'a',
    type: 'WINNER',
    serverId: 'a',
    timestamp: new Date('2027-01-01T12:00:00Z'),
    sequenceNumber: 1,
    clientEventId: 'evt-1',
    annotations: null,
    audioNoteDuration: null,
    ...overrides,
  };
}

describe('timeline-fold-first-fault.logic', () => {
  it('dobra FAULT_FIRST dentro de firstFaultDetail do ponto seguinte (1 linha por ponto real)', () => {
    const fault = makeLog({
      id: 'f1',
      type: 'FAULT_FIRST',
      sequenceNumber: 1,
      courtSide: 'ad',
      annotations: {
        isFirstServe: true,
        isSecondServe: false,
        firstFaultDetail: { errorType: 'out', serveEffect: 'slice', direction: 'aberto', courtZone: { x: 80, y: 55, side: 'receiver' } },
      },
    });
    const finish = makeLog({
      id: 'w2',
      type: 'DOUBLE_FAULT',
      winnerId: 'b',
      sequenceNumber: 2,
      annotations: { isFirstServe: false, isSecondServe: true },
    });

    const result = foldFirstFaultLogs([fault, finish]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('w2');
    expect(result[0].courtSide).toBe('ad');
    expect(result[0].annotations?.isSecondServe).toBe(true);
    expect(result[0].annotations?.firstFaultDetail).toEqual({
      errorType: 'out',
      serveEffect: 'slice',
      direction: 'aberto',
      courtZone: { x: 80, y: 55, side: 'receiver' },
    });
  });

  it('omite FAULT_FIRST ainda aberto no final da partida', () => {
    const winner = makeLog({ id: 'w1', sequenceNumber: 1 });
    const openFault = makeLog({ id: 'f2', type: 'FAULT_FIRST', sequenceNumber: 2 });
    const result = foldFirstFaultLogs([winner, openFault]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('w1');
  });

  it('preserva pontos legados sem FAULT_FIRST intactos', () => {
    const legacy = makeLog({
      id: 'l1',
      type: 'ACE',
      annotations: { firstFaultDetail: { errorType: 'net' }, isFirstServe: false, isSecondServe: true },
    });
    expect(foldFirstFaultLogs([legacy])).toEqual([legacy]);
  });
});
