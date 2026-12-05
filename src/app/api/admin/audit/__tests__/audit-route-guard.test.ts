const mockGetAccessUser = jest.fn();
const mockGetActor = jest.fn();
const mockWriteAuditLog = jest.fn();

jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: (...args: unknown[]) => mockGetAccessUser(...args),
}));
jest.mock('@/services/accessService', () => ({
  getActor: (...args: unknown[]) => mockGetActor(...args),
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args),
}));
jest.mock('@/lib/rls-context', () => ({
  runWithRLS: (_u: unknown, fn: () => unknown) => fn(),
}));
jest.mock('@/lib/logger', () => ({
  logger: { warn: jest.fn(), error: jest.fn() },
}));

import { NextRequest, NextResponse } from 'next/server';
import { auditEventsQuerySchema } from '@/schemas/audit-query';
import { maybeLogAuditViewed, withAuditReadGuard } from '../audit-route-guard.logic';

function makeReq(url: string) {
  return new NextRequest(url, { headers: { 'x-forwarded-for': '203.0.113.10', 'user-agent': 'jest-ua' } });
}

const okHandler = jest.fn(async (ctx, query) =>
  NextResponse.json({ data: { profile: ctx.activeProfile, limit: query.limit } }, { status: 200 }),
);

describe('audit-route-guard.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWriteAuditLog.mockResolvedValue({ id: 'al-1' });
  });

  it('retorna 401 quando usuário não está autenticado', async () => {
    mockGetAccessUser.mockResolvedValue(null);
    const res = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events'), auditEventsQuerySchema, okHandler);
    expect(res.status).toBe(401);
    expect(okHandler).not.toHaveBeenCalled();
  });

  it('retorna 403 para ATLETA sem permissão audit:read', async () => {
    mockGetAccessUser.mockResolvedValue({ id: 'u-atleta', role: 'ATLETA' });
    mockGetActor.mockResolvedValue({
      userId: 'u-atleta', isActive: true, canOperate: false, memberships: [],
      athletePlayerId: 'p-1', athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const res = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events'), auditEventsQuerySchema, okHandler);
    expect(res.status).toBe(403);
  });

  it('retorna 403 para GESTOR na Fase 5 mesmo autenticado', async () => {
    mockGetAccessUser.mockResolvedValue({ id: 'u-gestor', role: 'GESTOR' });
    mockGetActor.mockResolvedValue({
      userId: 'u-gestor', isActive: true, canOperate: true,
      memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE' }],
      athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const res = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events'), auditEventsQuerySchema, okHandler);
    expect(res.status).toBe(403);
    expect(okHandler).not.toHaveBeenCalled();
  });

  it('retorna 400 quando parâmetros de query são inválidos', async () => {
    mockGetAccessUser.mockResolvedValue({ id: 'u-admin', role: 'ADMIN' });
    mockGetActor.mockResolvedValue({
      userId: 'u-admin', isActive: true, canOperate: true,
      memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', status: 'ACTIVE' }],
      athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const res = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events?limit=999'), auditEventsQuerySchema, okHandler);
    expect(res.status).toBe(400);
  });

  it('permite 200 para ADMIN e SUPORTE', async () => {
    mockGetAccessUser.mockResolvedValue({ id: 'u-sup', role: 'SUPORTE' });
    mockGetActor.mockResolvedValue({
      userId: 'u-sup', isActive: true, canOperate: false,
      memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE' }],
      athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const resSup = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events'), auditEventsQuerySchema, okHandler);
    expect(resSup.status).toBe(200);
    expect((await resSup.json()).data.profile).toBe('SUPORTE');

    mockGetAccessUser.mockResolvedValue({ id: 'u-adm', role: 'ADMIN' });
    mockGetActor.mockResolvedValue({
      userId: 'u-adm', isActive: true, canOperate: true,
      memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', status: 'ACTIVE' }],
      athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const resAdm = await withAuditReadGuard(makeReq('http://localhost/api/admin/audit/events'), auditEventsQuerySchema, okHandler);
    expect(resAdm.status).toBe(200);
    expect((await resAdm.json()).data.profile).toBe('ADMIN');
  });

  it('grava AUDIT_VIEWED em consulta sensível e evita loop com cursor ou action=AUDIT_VIEWED', async () => {
    const req = makeReq('http://localhost/api/admin/audit/events');
    const ctx = {
      user: { id: 'u-adm', role: 'ADMIN' as const },
      actor: { userId: 'u-adm', isActive: true, canOperate: true, memberships: [], athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [] },
      activeProfile: 'ADMIN' as const,
    };

    await maybeLogAuditViewed(req, ctx, 'AuditLog', { cursor: 'cur-1', hasSensitiveFilter: true });
    await maybeLogAuditViewed(req, ctx, 'AuditLog', { action: 'AUDIT_VIEWED', hasSensitiveFilter: true });
    expect(mockWriteAuditLog).not.toHaveBeenCalled();

    await maybeLogAuditViewed(req, ctx, 'AuditLog', { hasSensitiveFilter: true, meta: { hasQuery: true } });
    expect(mockWriteAuditLog).toHaveBeenCalledTimes(1);
    expect(mockWriteAuditLog).toHaveBeenCalledWith(expect.objectContaining({
      actorUserId: 'u-adm',
      actorProfile: 'ADMIN',
      action: 'AUDIT_VIEWED',
      resourceType: 'AuditLog',
      userAgent: 'jest-ua',
    }));
  });
});
