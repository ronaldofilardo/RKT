import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { mockPrisma, setupCoachMocks } from './coachesAthletesTestKit';

let coachesMod: any;

describe('createCoach', () => {
  beforeEach(async () => {
    jest.resetModules();
    jest.clearAllMocks();
    setupCoachMocks();

    jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
    coachesMod = await import('../coaches-logic');
  });

  it('cria treinador com sucesso', async () => {
    const result = await coachesMod.createCoach('ct-1', 'u-gestor-1', {
      name: 'Treinador Teste',
      cpf: '111.444.777-35',
      birthDate: '15/03/1985',
      email: 'treinador@teste.com',
    });
    expect((result as any).ok).toBe(true);
    expect(mockPrisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          cpf: '11144477735',
          mustChangePassword: true,
          canOperate: true,
        }),
      }),
    );
    expect(mockPrisma.membership.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          kind: 'TREINADOR',
          ctId: 'ct-1',
          status: 'ACTIVE',
          createdByUserId: 'u-gestor-1',
        }),
      }),
    );
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.passwordResetRequest.create).toHaveBeenCalled();
  });

  it('gera senha provisória e mustChangePassword=true', async () => {
    await coachesMod.createCoach('ct-1', 'u-gestor-1', {
      name: 'Treinador Teste',
      cpf: '111.444.777-35',
      birthDate: '15/03/1985',
      email: 'treinador@teste.com',
    });
    const userData = mockPrisma.user.create.mock.calls[0][0].data;
    expect(userData.tempPasswordExpiresAt).toBeTruthy();
    expect(userData.mustChangePassword).toBe(true);
  });

  it('rejeita CPF duplicado', async () => {
    mockPrisma.user.findFirst.mockResolvedValue({ id: 'u-existing', cpf: '11144477735' });
    const result = await coachesMod.createCoach('ct-1', 'u-gestor-1', {
      name: 'Treinador Teste',
      cpf: '111.444.777-35',
      birthDate: '15/03/1985',
      email: 'novo@teste.com',
    });
    expect((result as any).error).toBe('CONFLICT');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('rejeita e-mail duplicado', async () => {
    mockPrisma.user.findFirst.mockResolvedValue({ id: 'u-existing', email: 'treinador@teste.com' });
    const result = await coachesMod.createCoach('ct-1', 'u-gestor-1', {
      name: 'Treinador Teste',
      cpf: '222.333.444-55',
      birthDate: '15/03/1985',
      email: 'treinador@teste.com',
    });
    expect((result as any).error).toBe('CONFLICT');
  });
});
