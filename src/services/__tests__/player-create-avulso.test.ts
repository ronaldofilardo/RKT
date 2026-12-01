jest.mock('@/lib/prisma', () => require('./playerServiceTestKit').createPrismaMock());
jest.mock('@/services/athlete-provision.logic', () => ({ ensureAthleteUserAccount: jest.fn() }));

import { prisma } from '@/lib/prisma';
import { createPlayer } from '@/services/playerService';
import { ensureAthleteUserAccount } from '@/services/athlete-provision.logic';
import { playerRow } from './playerServiceTestKit';

const mockPrisma = prisma as unknown as { player: { create: jest.Mock } };

describe('createPlayer — atleta avulso', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('persiste city/state, mantém PROVISIONAL e não provisiona conta', async () => {
    mockPrisma.player.create.mockResolvedValue(
      playerRow({ id: 'p-avulso', name: 'Visitante', city: 'Londrina', state: 'PR', identityStatus: 'PROVISIONAL' }),
    );

    const result = await createPlayer({
      name: 'Visitante',
      city: 'Londrina',
      state: 'PR',
      club: 'Clube Norte',
      isAvulso: true,
      myClub: true,
      ctId: 'ct-1',
      createdByUserId: 'coach-1',
      actorProfile: 'TREINADOR',
    });

    expect(result.id).toBe('p-avulso');
    expect(mockPrisma.player.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Visitante',
          city: 'Londrina',
          state: 'PR',
          club: 'Clube Norte',
          identityStatus: 'PROVISIONAL',
        }),
      }),
    );
    expect(ensureAthleteUserAccount).not.toHaveBeenCalled();
  });
});
