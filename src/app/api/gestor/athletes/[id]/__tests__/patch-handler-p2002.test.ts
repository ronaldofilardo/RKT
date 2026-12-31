import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: { playerCT: { findFirst: jest.fn() } },
}));
jest.mock('../patch-persist.logic', () => ({ persistAthletePatch: jest.fn() }));
jest.mock('../patch-identity-guard.logic', () => ({ assertAthleteUserCpfChangeAllowed: jest.fn() }));
jest.mock('../athletes-status.logic', () => ({ handleAthleteStatusPatch: jest.fn() }));

import { prisma } from '@/lib/prisma';
import { persistAthletePatch } from '../patch-persist.logic';
import { handleAthletePatch } from '../patch-handler.logic';

describe('handleAthletePatch P2002 handling', () => {
  it('retorna 409 amigável quando P2002 em cpfHash ocorre para atleta sem conta', async () => {
    (prisma.playerCT.findFirst as jest.Mock).mockResolvedValueOnce({
      player: { id: 'p-1', userId: null, user: null },
    });
    (persistAthletePatch as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: 'Player_cpfHash_unique_idx' },
    });

    const req = new NextRequest('http://localhost/api/gestor/athletes/p-1', {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'Atleta Sem Conta',
        cpf: '52998224725',
        birthDate: '2012-01-01',
        gender: 'MALE',
        dominance: 'RIGHT',
      }),
    });

    const res = await handleAthletePatch(
      req,
      'ct-1',
      { id: 'g-1', role: 'ANNOTATOR' },
      Promise.resolve({ id: 'p-1' }),
    );
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({ error: 'CONFLICT', message: 'CPF já cadastrado para outro atleta.' });
  });
});
