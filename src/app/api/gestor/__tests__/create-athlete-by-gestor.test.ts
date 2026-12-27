import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { mockPrisma, setupAthleteMocks, makeAthleteInput } from './coachesAthletesTestKit';

let athletesMod: any;

describe('createAthleteByGestor', () => {
  beforeEach(async () => {
    jest.resetModules();
    jest.clearAllMocks();
    setupAthleteMocks();

    jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
    athletesMod = await import('../athletes-logic');
  });

  it('cria atleta com sucesso', async () => {
    const result = await athletesMod.createAthleteByGestor(
      makeAthleteInput({ issuedByUserId: 'u-gestor-1' }),
    );
    expect((result as any).conflict).toBe(false);
    expect(mockPrisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          cpf: '22233344455',
          mustChangePassword: true,
          canOperate: true,
        }),
      }),
    );
    expect(mockPrisma.player.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'u-athlete-1',
          gender: 'MASCULINO',
          dominance: 'DESTRO',
        }),
      }),
    );
    expect(mockPrisma.playerCT.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ ctId: 'ct-1', status: 'ACTIVE' }),
        update: { status: 'ACTIVE', endedAt: null },
      }),
    );
    expect(mockPrisma.coachAthleteLink.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({ playerId: 'p-1', status: 'ACTIVE' }),
        ]),
      }),
    );
  });

  it('detecta atleta já cadastrado (conflito de CPF)', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u-existing',
      cpf: '22233344455',
      name: 'Coah Carter',
    });
    const result = await athletesMod.createAthleteByGestor(makeAthleteInput());
    expect((result as any).conflict).toBe(true);
    expect((result as any).inviteKind).toBe('ATLETA');
    expect((result as any).canLinkExisting).toBe(true);
    expect((result as any).existingUserName).toBe('Coah Carter');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('vincula a conta existente ao elenco do clube quando linkExisting=true', async () => {
    mockPrisma.player.create.mockResolvedValue({ id: 'u-existing-player', name: 'Coah Carter' });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u-existing',
      cpf: '22233344455',
      name: 'Coah Carter',
      email: 'coach@rkt.com',
    });
    const result = await athletesMod.createAthleteByGestor(
      makeAthleteInput({ birthDate: '2015-01-01', issuedByUserId: 'u-gestor-1', linkExisting: true }),
    );

    expect((result as any).conflict).toBe(false);
    expect((result as any).isExistingUser).toBe(true);
    expect((result as any).userId).toBe('u-existing');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
    expect(mockPrisma.player.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Coah Carter',
          cpf: '22233344455',
          userId: 'u-existing',
          createdByUserId: 'u-gestor-1',
          gender: 'MASCULINO',
          dominance: 'DESTRO',
        }),
      }),
    );
    expect(mockPrisma.playerCT.upsert).toHaveBeenCalledWith({
      where: { playerId_ctId: { playerId: 'u-existing-player', ctId: 'ct-1' } },
      create: { playerId: 'u-existing-player', ctId: 'ct-1', status: 'PENDING', initiatedBy: 'GESTOR' },
      update: { status: 'PENDING', initiatedBy: 'GESTOR', endedAt: null },
    });
    expect(mockPrisma.coachAthleteLink.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [expect.objectContaining({ coachUserId: 'u-coach-1', playerId: 'u-existing-player', status: 'ACTIVE' })],
      }),
    );
  });
});
