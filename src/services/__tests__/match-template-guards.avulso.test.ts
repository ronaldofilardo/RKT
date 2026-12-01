jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn(), findMany: jest.fn() },
    consentRecord: { findFirst: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { assertPublicMatchGuards } from '../match-template-guards.logic';

const mockFindMany = prisma.player.findMany as jest.Mock;
const mockConsentFindFirst = prisma.consentRecord.findFirst as jest.Mock;

describe('assertPublicMatchGuards — atleta avulso', () => {
  beforeEach(() => jest.clearAllMocks());

  it('permite atleta PROVISIONAL sem birthDate em partida pública sem exigir consentimento', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'p-avulso', name: 'Fenomneo', birthDate: null, guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'PROVISIONAL' },
    ]);

    await expect(assertPublicMatchGuards({ playerIds: ['p-avulso'] })).resolves.toBeUndefined();
    expect(mockConsentFindFirst).not.toHaveBeenCalled();
  });

  it('continua bloqueando atleta PROVISIONAL menor quando birthDate está preenchida sem consentimento', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'p-menor', name: 'Jovem', birthDate: new Date('2015-01-01'), guardianGate: 'AGUARDANDO_RESPONSAVEL', identityStatus: 'PROVISIONAL' },
    ]);
    mockConsentFindFirst.mockResolvedValue(null);

    await expect(assertPublicMatchGuards({ playerIds: ['p-menor'] })).rejects.toMatchObject({ code: 'CONSENT_REQUIRED' });
  });
});
