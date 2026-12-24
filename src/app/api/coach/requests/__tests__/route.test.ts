import { NextRequest } from 'next/server';
import { GET } from '../route';
import { PUT } from '../[id]/route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn().mockResolvedValue({ createdAt: new Date(), role: 'ANNOTATOR', billingExempt: true, canOperate: true }) },
    membership: { findFirst: jest.fn() },
    coachAthleteLink: { findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    consentRecord: { findFirst: jest.fn() },
    auditLog: { create: jest.fn() },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: any) => cb(prisma)),
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _resolver, handler) => handler({ user: { id: 'coach-1' } })),
}));

jest.mock('@/services/accessService', () => ({ invalidateActor: jest.fn() }));

describe('/api/coach/requests & /api/coach/requests/[id]', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET retorna 403 se não for treinador particular', async () => {
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await GET(new NextRequest('http://localhost:3000/api/coach/requests'));
    expect(res.status).toBe(403);
  });

  it('GET lista solicitações pendentes recebidas', async () => {
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue({ id: 'm-1' });
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([{
      id: 'cal-1', playerId: 'p-1', initiatedBy: 'ATHLETE', requestedAt: new Date('2026-12-01T10:00:00Z'),
      player: { name: 'Atleta Adulto', birthDate: new Date('1995-01-01T00:00:00Z'), age: 31, guardianLinks: [], consentRecords: [] },
    }]);

    const res = await GET(new NextRequest('http://localhost:3000/api/coach/requests'));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.count).toBe(1);
    expect(json.items[0].isSelfRequest).toBe(true);
  });

  it('PUT bloqueia aceite de menor sem consentimento DATA ativo (403)', async () => {
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue({ id: 'm-1' });
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'cal-1', playerId: 'p-1', player: { userId: 'u-1', birthDate: new Date('2012-05-10T00:00:00Z') },
    });
    (prisma.consentRecord.findFirst as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/coach/requests/cal-1', {
      method: 'PUT', body: JSON.stringify({ decision: 'ACCEPT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'cal-1' }) });
    expect(res.status).toBe(403);
    expect(prisma.coachAthleteLink.update).not.toHaveBeenCalled();
  });

  it('PUT aceita menor quando consentimento DATA está ativo', async () => {
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue({ id: 'm-1' });
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'cal-1', playerId: 'p-1', player: { userId: 'u-1', birthDate: new Date('2012-05-10T00:00:00Z') },
    });
    (prisma.consentRecord.findFirst as jest.Mock).mockResolvedValue({ id: 'cr-1' });

    const req = new NextRequest('http://localhost:3000/api/coach/requests/cal-1', {
      method: 'PUT', body: JSON.stringify({ decision: 'ACCEPT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'cal-1' }) });
    expect(res.status).toBe(200);
    expect(prisma.coachAthleteLink.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'cal-1' }, data: expect.objectContaining({ status: 'ACTIVE' }) }),
    );
  });
});
