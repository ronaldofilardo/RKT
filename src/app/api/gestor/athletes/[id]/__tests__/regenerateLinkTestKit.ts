import { NextRequest } from 'next/server';

export const mockPrisma = {
  playerCT: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), upsert: jest.fn() },
  user: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  player: { findFirst: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  membership: { findMany: jest.fn() },
  coachAthleteLink: { createMany: jest.fn() },
  auditLog: { create: jest.fn() },
  linkInvite: { create: jest.fn() },
  passwordResetRequest: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  guardianInvite: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  guardianLink: { findFirst: jest.fn() },
  $transaction: jest.fn(),
};

export function makeRequest() {
  return new NextRequest('http://localhost:3000/api/gestor/athletes/p-1/regenerate-link', {
    method: 'POST',
  });
}

export function mockExistingAccount() {
  (mockPrisma.playerCT.findFirst as any).mockResolvedValue({
    id: 'pct-1',
    playerId: 'p-1',
    ctId: 'ct-1',
    player: {
      id: 'p-1',
      name: 'Atleta Com Conta',
      cpf: '52998224725',
      email: null,
      birthDate: new Date('1985-03-15T00:00:00.000Z'),
      userId: 'u-1',
      user: { id: 'u-1', email: 'atleta@email.com' },
    },
  });
  (mockPrisma.linkInvite.create as any).mockResolvedValue({});
  (mockPrisma.passwordResetRequest.findFirst as any).mockResolvedValue(null);
  (mockPrisma.passwordResetRequest.create as any).mockResolvedValue({});
  (mockPrisma.user.update as any).mockResolvedValue({});
}

export function mockAthleteWithoutAccount(overrides: Partial<Record<string, unknown>> = {}) {
  const record = {
    id: 'pct-2',
    playerId: 'p-2',
    ctId: 'ct-1',
    player: {
      id: 'p-2',
      name: 'Marcos',
      cpf: '52998224725',
      email: null,
      birthDate: new Date('1990-07-04T00:00:00.000Z'),
      userId: null,
      user: null,
      ...overrides,
    },
  };
  (mockPrisma.playerCT.findFirst as any).mockResolvedValue(record);
  (mockPrisma.user.findFirst as any).mockResolvedValue(null);
  (mockPrisma.$transaction as any).mockImplementation(async (fn: any) => fn(mockPrisma));
  (mockPrisma.user.create as any).mockResolvedValue({ id: 'u-novo', email: '52998224725@local' });
  (mockPrisma.player.update as any).mockResolvedValue({});
  (mockPrisma.linkInvite.create as any).mockResolvedValue({});
  (mockPrisma.passwordResetRequest.findFirst as any).mockResolvedValue(null);
  (mockPrisma.passwordResetRequest.create as any).mockResolvedValue({});
  (mockPrisma.user.update as any).mockResolvedValue({});
  return record;
}

export function mockLinkSideEffects() {
  (mockPrisma.player.findFirst as any).mockResolvedValue(null);
  (mockPrisma.playerCT.findFirst as any).mockResolvedValue(null);
  (mockPrisma.playerCT.create as any).mockResolvedValue({});
  (mockPrisma.membership.findMany as any).mockResolvedValue([]);
  (mockPrisma.coachAthleteLink.createMany as any).mockResolvedValue({ count: 0 });
  (mockPrisma.auditLog.create as any).mockResolvedValue({});
}

export function mockMinorAccount() {
  mockExistingAccount();
  (mockPrisma.playerCT.findFirst as any).mockResolvedValue({
    id: 'pct-minor',
    playerId: 'p-minor',
    ctId: 'ct-1',
    player: {
      id: 'p-minor',
      name: 'Atleta Menor',
      cpf: '52998224725',
      email: null,
      birthDate: new Date('2012-05-10T00:00:00.000Z'),
      userId: 'u-minor',
      user: { id: 'u-minor', email: 'menor@local' },
    },
  });
  (mockPrisma.guardianInvite.findFirst as any).mockResolvedValue({
    id: 'gi-1',
    preGuardianName: 'Maria Silva (Mãe)',
  });
  (mockPrisma.player.findUnique as any).mockResolvedValue({
    id: 'p-minor',
    guardianLinks: [],
    guardianInvites: [],
    consentRecords: [],
  });
  (mockPrisma.guardianInvite.update as any).mockResolvedValue({});
}
