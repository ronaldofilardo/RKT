import { NextRequest } from 'next/server';
import { GET } from '../pix-status/route';
import { getUserFromRequestScoped } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/auth', () => ({ getUserFromRequestScoped: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findUnique: jest.fn() },
    membership: { findFirst: jest.fn() },
    guardianLink: { findFirst: jest.fn() },
    player: { findFirst: jest.fn() },
  },
}));

const mockAuth = getUserFromRequestScoped as jest.Mock;
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('GET /api/checkout/pix-status', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 401 quando não autenticado', async () => {
    mockAuth.mockResolvedValueOnce(null);
    const req = new NextRequest('http://localhost/api/checkout/pix-status?subscriptionId=sub-1');
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it('retorna 403 quando usuário não é dono da assinatura', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-other', role: 'ANNOTATOR' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({
      userId: 'u-owner', ctId: null, playerId: null, status: 'TRIAL', invoices: [],
    });
    const req = new NextRequest('http://localhost/api/checkout/pix-status?subscriptionId=sub-1');
    const res = await GET(req);
    expect(res.status).toBe(403);
  });

  it('retorna 200 e isPaid true para o dono da assinatura paga', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-owner', role: 'ANNOTATOR' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({
      userId: 'u-owner', ctId: null, playerId: null, status: 'ACTIVE',
      invoices: [{ status: 'CONFIRMED', paidAt: new Date() }],
    });
    const req = new NextRequest('http://localhost/api/checkout/pix-status?subscriptionId=sub-1');
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.isPaid).toBe(true);
  });

  it('permite consulta por membro ativo do CT dono da assinatura', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-gestor', role: 'ANNOTATOR' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({
      userId: null, ctId: 'ct-1', playerId: null, status: 'TRIAL',
      invoices: [{ status: 'PENDING', paidAt: null }],
    });
    (mockPrisma.membership.findFirst as jest.Mock).mockResolvedValueOnce({ id: 'mem-1' });
    const req = new NextRequest('http://localhost/api/checkout/pix-status?subscriptionId=sub-ct');
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.isPaid).toBe(false);
  });
});
