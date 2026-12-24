import { NextRequest } from 'next/server';

const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();
const mockAuditCreate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
    auditLog: { create: (...args: unknown[]) => mockAuditCreate(...args) },
  },
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _cap: unknown, _res: unknown, handler: (ctx: unknown) => unknown) =>
    handler({ user: { id: 'u-gestor-a' } }),
}));
jest.mock('@/services/ct-billing-guard', () => ({
  assertCtWritable: jest.fn().mockResolvedValue(null),
}));
jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn().mockResolvedValue('ct-a'),
  denyGestor: jest.fn(),
}));

import { PATCH } from '../route';

describe('PATCH /api/gestor/clubs/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('bloqueia com 403 tentativa de alterar outro clube (IDOR cross-tenant)', async () => {
    const req = new NextRequest('http://localhost:3000/api/gestor/clubs/ct-b', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct-b' }) });
    expect(res.status).toBe(403);
    expect(mockFindUnique).not.toHaveBeenCalled();
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('bloqueia com 409 reativação de clube encerrado permanentemente', async () => {
    mockFindUnique.mockResolvedValue({ id: 'ct-a', status: 'SUSPENDED', closureStatus: 'APPROVED' });
    const req = new NextRequest('http://localhost:3000/api/gestor/clubs/ct-a', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ACTIVE' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct-a' }) });
    expect(res.status).toBe(409);
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});
