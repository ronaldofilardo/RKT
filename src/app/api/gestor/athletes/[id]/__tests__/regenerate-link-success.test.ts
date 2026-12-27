import { describe, it, expect, beforeEach } from '@jest/globals';
import {
  mockPrisma,
  makeRequest,
  mockExistingAccount,
  mockAthleteWithoutAccount,
  mockLinkSideEffects,
  mockMinorAccount,
} from './regenerateLinkTestKit';

jest.mock('@/lib/prisma', () => ({
  prisma: jest.requireActual<typeof import('./regenerateLinkTestKit')>('./regenerateLinkTestKit').mockPrisma,
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: any, _act: any, _res: any, handler: any) =>
    handler({ user: { id: 'u-gestor-1' } }),
}));
jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn().mockResolvedValue('ct-1'),
  denyGestor: jest.fn(),
}));

describe('POST /api/gestor/athletes/[id]/regenerate-link — sucesso', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('gera o link para atleta com conta sem criar nova conta', async () => {
    mockExistingAccount();
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-1' }) });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.token).toEqual(expect.any(String));
    expect(data.message).toContain('regenerado');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
    expect(mockPrisma.linkInvite.create).toHaveBeenCalled();
  });

  it('cria a conta de acesso do atleta sem conta antes de emitir o link', async () => {
    mockAthleteWithoutAccount();
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(200);
    expect((await res.json()).token).toEqual(expect.any(String));
    expect(mockPrisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Marcos',
          email: '52998224725@local',
          cpf: '52998224725',
          role: 'ANNOTATOR',
          canOperate: true,
          mustChangePassword: true,
        }),
      }),
    );
    expect(mockPrisma.player.update).toHaveBeenCalledWith({
      where: { id: 'p-2' },
      data: { userId: 'u-novo', identityStatus: 'CONFIRMED' },
    });
    expect(mockPrisma.linkInvite.create).toHaveBeenCalled();
  });

  it('vincula a conta existente com o mesmo CPF e emite o link de senha', async () => {
    const record = mockAthleteWithoutAccount();
    mockLinkSideEffects();
    (mockPrisma.playerCT.findFirst as any).mockResolvedValueOnce(record).mockResolvedValue(null);
    (mockPrisma.user.findFirst as any).mockResolvedValue({
      id: 'u-existente',
      name: 'Coah Carter',
      email: 'coach@rkt.com',
      cpf: '52998224725',
    });

    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(200);
    expect((await res.json()).token).toEqual(expect.any(String));
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
    expect(mockPrisma.player.update).toHaveBeenCalledWith({
      where: { id: 'p-2' },
      data: { userId: 'u-existente', identityStatus: 'CONFIRMED' },
    });
    expect(mockPrisma.playerCT.upsert).toHaveBeenCalledWith({
      where: { playerId_ctId: { playerId: 'p-2', ctId: 'ct-1' } },
      create: { playerId: 'p-2', ctId: 'ct-1', status: 'ACTIVE', initiatedBy: 'GESTOR' },
      update: { status: 'ACTIVE', initiatedBy: 'GESTOR', endedAt: null },
    });
    expect(mockPrisma.linkInvite.create).toHaveBeenCalled();
  });

  it('gera dois links (ativação e ciência do responsável) quando o atleta é menor de 18 anos', async () => {
    mockMinorAccount();

    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-minor' }) });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.isMinor).toBe(true);
    expect(data.isConsented).toBe(false);
    expect(data.token).toEqual(expect.any(String));
    expect(data.guardianNoticeToken).toEqual(expect.any(String));
    expect(data.guardianName).toBe('Maria Silva (Mãe)');
    expect(mockPrisma.guardianInvite.update).toHaveBeenCalled();
  });
});
