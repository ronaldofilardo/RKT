jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { create: jest.fn(), update: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { createPlayerRow } from '../player-create-row.logic';
import { updatePlayer } from '../player-service-mutations.logic';

describe('player P2002 conflict classification', () => {
  beforeEach(() => jest.clearAllMocks());

  it('createPlayerRow mapeia P2002 de cpfHash para CPF_ALREADY_IN_USE', async () => {
    (prisma.player.create as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: 'Player_cpfHash_unique_idx' },
    });

    await expect(createPlayerRow({ data: { name: 'Ana' } })).rejects.toMatchObject({
      status: 409,
      message: 'Este CPF já está cadastrado para outro atleta.',
      details: { code: 'CPF_ALREADY_IN_USE' },
    });
  });

  it('createPlayerRow mapeia P2002 de nickname para NICKNAME_TAKEN', async () => {
    (prisma.player.create as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: ['nickname'] },
    });

    await expect(createPlayerRow({ data: { name: 'Ana' } })).rejects.toMatchObject({
      status: 409,
      message: 'Apelido já está em uso',
      details: { code: 'NICKNAME_TAKEN' },
    });
  });

  it('updatePlayer mapeia P2002 de cpfHash para CPF_ALREADY_IN_USE', async () => {
    (prisma.player.update as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: ['cpfHash'] },
    });

    await expect(updatePlayer('p-1', { cpf: '52998224725' })).rejects.toMatchObject({
      status: 409,
      message: 'Este CPF já está cadastrado para outro atleta.',
      details: { code: 'CPF_ALREADY_IN_USE' },
    });
  });
});
