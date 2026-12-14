import { buildPointPayload } from '../point-payload';
import { PointFlowInputSchema } from '@/schemas/rally';
import { RallyDetailsSchema } from '@/schemas/contracts';
import { buildAnnotationsPayload } from '@/app/api/matches/[id]/point/route.logic';
import { withCourtZone } from '@/hooks/court-zone.logic';
import type { PointFlow } from '../types';

const zone = { x: 42.5, y: 71, side: 'receiver' as const };

function flowWithZone(): PointFlow {
  return {
    winnerId: '11111111-1111-4111-8111-111111111111',
    type: 'WINNER',
    serverId: '11111111-1111-4111-8111-111111111111',
    timestamp: 1700000000000,
    isFirstServe: true,
    isSecondServe: false,
    rallyLength: 4,
    rallyDetails: {
      vencedor: 'sacador',
      situacao: 'devolucao',
      tipo: 'winner',
      golpe: 'fh',
      previewBalls: 4,
      courtZone: zone,
    },
  };
}

describe('courtZone — contrato de persistência (sem migration Prisma)', () => {
  it('RallyDetailsSchema aceita courtZone válido e rejeita side fora do enum', () => {
    const base = { vencedor: 'sacador', situacao: 'devolucao', tipo: 'winner', golpe: 'fh', previewBalls: 4 };
    expect(RallyDetailsSchema.safeParse({ ...base, courtZone: zone }).success).toBe(true);
    expect(RallyDetailsSchema.safeParse({ ...base, courtZone: { x: 10, y: 10, side: 'up' } }).success).toBe(false);
    expect(RallyDetailsSchema.safeParse({ ...base, courtZone: { x: 101, y: 10, side: 'server' } }).success).toBe(false);
  });

  it('PointFlowInputSchema valida e buildAnnotationsPayload preserva rallyDetails.courtZone', () => {
    const payload = buildPointPayload(flowWithZone(), 7, 'evt-courtzone');
    const parsed = PointFlowInputSchema.safeParse(payload);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const annotations = buildAnnotationsPayload(parsed.data);
    expect(annotations.rallyDetails).toMatchObject({ courtZone: zone });
  });

  it('withCourtZone só anexa quando há marcação (sem mutar o original)', () => {
    const details = { tipo: 'winner' } as { tipo: string; courtZone?: typeof zone };
    expect(withCourtZone(details)).toBe(details);
    expect(withCourtZone(details, zone)).toEqual({ tipo: 'winner', courtZone: zone });
    expect(details.courtZone).toBeUndefined();
  });
});
