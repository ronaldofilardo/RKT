jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn(), findMany: jest.fn() },
    consentRecord: { findFirst: jest.fn(), findMany: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { assertPublicMatchGuards } from '../match-template-guards.logic';

const mockFindMany = prisma.player.findMany as jest.Mock;
const mockConsentFindMany = prisma.consentRecord.findMany as jest.Mock;

describe('assertPublicMatchGuards — atleta avulso', () => {
  beforeEach(() => jest.clearAllMocks());

  it('permite atleta PROVISIONAL sem birthDate em partida pública sem exigir consentimento', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'p-avulso', name: 'Fenomneo', birthDate: null, guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'PROVISIONAL' },
    ]);

    await expect(assertPublicMatchGuards({ playerIds: ['p-avulso'] })).resolves.toBeUndefined();
    expect(mockConsentFindMany).not.toHaveBeenCalled();
  });

  it('continua bloqueando atleta PROVISIONAL menor quando birthDate está preenchida sem consentimento', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'p-menor', name: 'Jovem', birthDate: new Date('2015-01-01'), guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'PROVISIONAL' },
    ]);
    mockConsentFindMany.mockResolvedValue([]);

    await expect(assertPublicMatchGuards({ playerIds: ['p-menor'] })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED' });
  });

  it('valida múltiplos atletas protegidos em uma única consulta de consentimento (sem N+1)', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'p-1', name: 'M1', birthDate: new Date('2014-01-01'), guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'CONFIRMED' },
      { id: 'p-2', name: 'M2', birthDate: new Date('2015-01-01'), guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'CONFIRMED' },
    ]);
    mockConsentFindMany.mockResolvedValue([{ playerId: 'p-1' }, { playerId: 'p-2' }]);

    await expect(assertPublicMatchGuards({ playerIds: ['p-1', 'p-2'] })).resolves.toBeUndefined();
    expect(mockConsentFindMany).toHaveBeenCalledTimes(1);
  });
});
