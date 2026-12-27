import { describe, it, expect, beforeEach } from '@jest/globals';
import { mockPrisma, makeRequest, mockAthleteWithoutAccount } from './regenerateLinkTestKit';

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

describe('POST /api/gestor/athletes/[id]/regenerate-link — erros e bloqueios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 404 quando não há vínculo do atleta com o clube', async () => {
    (mockPrisma.playerCT.findFirst as any).mockResolvedValue(null);
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-x' }) });

    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.error).toBe('NOT_FOUND');
    expect(data.message).toBe('Vínculo de atleta não encontrado');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('orienta a completar a data de nascimento quando ela falta', async () => {
    mockAthleteWithoutAccount({ birthDate: null });
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('VALIDATION_ERROR');
    expect(data.message).toContain('data de nascimento');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('orienta a completar o CPF quando ele falta', async () => {
    mockAthleteWithoutAccount({ cpf: null });
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('VALIDATION_ERROR');
    expect(data.message).toContain('CPF');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('retorna 409 quando a conta já está vinculada a outro atleta', async () => {
    mockAthleteWithoutAccount();
    (mockPrisma.user.findFirst as any).mockResolvedValue({
      id: 'u-existente',
      name: 'Outro Atleta',
      email: 'outro@rkt.com',
      cpf: '52998224725',
    });
    (mockPrisma.player.findFirst as any).mockResolvedValue({ id: 'p-outro' });

    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toBe('CONFLICT');
    expect(data.message).toContain('outro atleta');
    expect(mockPrisma.player.update).not.toHaveBeenCalled();
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('retorna 409 quando o e-mail do atleta pertence a outra conta', async () => {
    mockAthleteWithoutAccount();
    (mockPrisma.user.findFirst as any).mockResolvedValue({
      id: 'u-outro',
      name: 'Outro',
      email: '52998224725@local',
      cpf: '11122233344',
    });

    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-2' }) });

    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toBe('CONFLICT');
    expect(data.message).toContain('outra conta');
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('bloqueia regeneração com 403 quando conta já está ativa (mustChangePassword=false)', async () => {
    (mockPrisma.playerCT.findFirst as any).mockResolvedValue({
      id: 'pct-1',
      playerId: 'p-1',
      ctId: 'ct-1',
      player: {
        id: 'p-1',
        name: 'Atleta Ativo',
        cpf: '52998224725',
        email: null,
        birthDate: new Date('1985-03-15T00:00:00.000Z'),
        userId: 'u-1',
        user: { id: 'u-1', email: 'atleta@email.com', mustChangePassword: false },
      },
    });
    const { POST } = await import('../regenerate-link/route');
    const res = await POST(makeRequest(), { params: Promise.resolve({ id: 'p-1' }) });
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('ACCOUNT_ALREADY_ACTIVE');
    expect(mockPrisma.linkInvite.create).not.toHaveBeenCalled();
  });
});
