import { prisma } from '@/lib/prisma';
import { resolveBlockedMinorPlayerIds } from '../spectator-share-minor-gate.logic';

describe('resolveBlockedMinorPlayerIds — atleta avulso', () => {
  const now = new Date('2026-12-24T12:00:00Z');
  const avulso = { id: 'p-avulso', birthDate: null, identityStatus: 'PROVISIONAL' };
  const confirmedMinor = { id: 'p-minor', birthDate: '2012-05-10', identityStatus: 'CONFIRMED' };
  const confirmedNoBirth = { id: 'p-nobirth', birthDate: null, identityStatus: 'CONFIRMED' };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('permite atleta avulso (PROVISIONAL sem birthDate) em modo CIRCLE', async () => {
    const findMany = jest.spyOn(prisma.consentRecord, 'findMany').mockResolvedValue([]);
    const blocked = await resolveBlockedMinorPlayerIds([avulso], now, 'CIRCLE');
    expect(blocked).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });

  it('bloqueia atleta avulso em modo PUBLIC', async () => {
    jest.spyOn(prisma.consentRecord, 'findMany').mockResolvedValue([]);
    const blocked = await resolveBlockedMinorPlayerIds([avulso], now, 'PUBLIC');
    expect(blocked).toEqual(['p-avulso']);
  });

  it('mantém bloqueio em CIRCLE para menor conhecido sem consentimento BROADCAST', async () => {
    jest.spyOn(prisma.consentRecord, 'findMany').mockResolvedValue([]);
    const blocked = await resolveBlockedMinorPlayerIds([avulso, confirmedMinor, confirmedNoBirth], now, 'CIRCLE');
    expect(blocked).toEqual(['p-minor', 'p-nobirth']);
  });

  it('permite CIRCLE com menor consentido e oponente avulso', async () => {
    jest.spyOn(prisma.consentRecord, 'findMany').mockResolvedValue([{ playerId: 'p-minor' }] as never);
    const blocked = await resolveBlockedMinorPlayerIds([avulso, confirmedMinor], now, 'CIRCLE');
    expect(blocked).toEqual([]);
  });
});
