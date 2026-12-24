jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { update: jest.fn() },
  },
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _roles, _scope, handler) =>
    handler({ user: { id: 'u-guardian' }, actor: { canOperate: false } })
  ),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeAuditLog } from '@/services/audit-log.service';
import { POST } from '../route';

describe('POST /api/guardians/me/upgrade', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 402 PLAN_REQUIRED sem alterar canOperate e registra log de auditoria', async () => {
    const req = new NextRequest('http://localhost/api/guardians/me/upgrade', { method: 'POST' });
    const res = await POST(req);
    expect(res.status).toBe(402);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.error).toBe('PLAN_REQUIRED');
    expect((prisma as any).user.update).not.toHaveBeenCalled();
    expect(writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'GUARDIAN_UPGRADE_REQUIRES_PLAN' })
    );
  });
});
