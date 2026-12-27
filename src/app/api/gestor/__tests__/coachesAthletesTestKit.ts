import { jest } from '@jest/globals';

export const mockPrisma = {
  user: {
    findFirst: jest.fn<any>(),
    findUnique: jest.fn<any>(),
    create: jest.fn<any>(),
  },
  membership: {
    create: jest.fn<any>(),
    findMany: jest.fn<any>(),
  },
  player: {
    create: jest.fn<any>(),
    findFirst: jest.fn<any>(),
    update: jest.fn<any>(),
  },
  playerCT: {
    create: jest.fn<any>(),
    findFirst: jest.fn<any>(),
    update: jest.fn<any>(),
    upsert: jest.fn<any>(),
  },
  auditLog: {
    create: jest.fn<any>(),
  },
  passwordResetRequest: {
    create: jest.fn<any>(),
  },
  coachAthleteLink: {
    createMany: jest.fn<any>(),
  },
  $transaction: jest.fn(async (fn: any) => fn(mockPrisma)),
};

export function setupCoachMocks() {
  mockPrisma.user.findFirst.mockResolvedValue(null);
  mockPrisma.user.create.mockResolvedValue({
    id: 'u-coach-1',
    name: 'Treinador Teste',
    email: 'treinador@teste.com',
    cpf: '11144477735',
  });
  mockPrisma.membership.create.mockResolvedValue({});
  mockPrisma.passwordResetRequest.create.mockResolvedValue({});
}

export function setupAthleteMocks() {
  mockPrisma.user.findUnique.mockResolvedValue(null);
  mockPrisma.user.create.mockResolvedValue({
    id: 'u-athlete-1',
    name: 'Atleta Teste',
    email: 'atleta@teste.com',
    cpf: '22233344455',
  });
  mockPrisma.player.create.mockResolvedValue({
    id: 'p-1',
    name: 'Atleta Teste',
    userId: 'u-athlete-1',
  });
  mockPrisma.playerCT.create.mockResolvedValue({});
  mockPrisma.playerCT.findFirst.mockResolvedValue(null);
  mockPrisma.playerCT.update.mockResolvedValue({});
  mockPrisma.playerCT.upsert.mockResolvedValue({});
  mockPrisma.player.findFirst.mockResolvedValue(null);
  mockPrisma.auditLog.create.mockResolvedValue({});
  mockPrisma.passwordResetRequest.create.mockResolvedValue({});
  mockPrisma.membership.findMany.mockResolvedValue([{ userId: 'u-coach-1' }]);
}

export function makeAthleteInput(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Atleta Teste',
    cpf: '222.333.444-55',
    birthDate: '10/06/2000',
    email: 'atleta@teste.com',
    gender: 'MASCULINO',
    laterality: 'DESTRO',
    ctId: 'ct-1',
    ...overrides,
  };
}
