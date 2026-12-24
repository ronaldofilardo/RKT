const mockWithAccessHandler = jest.fn();
const mockFindMany = jest.fn();
const mockReportApiError = jest.fn();
const mockLogError = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: { auditLog: { findMany: (...args: unknown[]) => mockFindMany(...args) } },
}));
jest.mock('@/lib/api.logic', () => ({
  reportApiError: (...args: unknown[]) => mockReportApiError(...args),
}));
jest.mock('@/lib/logger', () => ({
  logger: { error: (...args: unknown[]) => mockLogError(...args) },
}));

import { NextRequest, NextResponse } from 'next/server';
import { GET, POST } from '../route';

describe('/api/audit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _ct, handler) => handler({}));
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('GET repassa 401 sem autenticação', async () => {
    mockWithAccessHandler.mockResolvedValueOnce(NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }));
    const res = await GET(new NextRequest('http://localhost/api/audit'));
    expect(res.status).toBe(401);
    expect(mockWithAccessHandler).toHaveBeenCalledWith(expect.anything(), 'audit:read', null, expect.any(Function));
  });

  it('GET repassa 403 sem permissão audit:read', async () => {
    mockWithAccessHandler.mockResolvedValueOnce(NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 }));
    const res = await GET(new NextRequest('http://localhost/api/audit'));
    expect(res.status).toBe(403);
  });

  it('GET retorna até 100 logs ordenados por createdAt desc', async () => {
    mockFindMany.mockResolvedValueOnce([{ id: 'a-1', action: 'LOGIN' }]);
    const res = await GET(new NextRequest('http://localhost/api/audit'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.items).toEqual([{ id: 'a-1', action: 'LOGIN' }]);
    expect(mockFindMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' }, take: 100 });
  });

  it('GET delega erro inesperado para reportApiError (500)', async () => {
    mockFindMany.mockRejectedValueOnce(new Error('boom'));
    const res = await GET(new NextRequest('http://localhost/api/audit'));
    expect(res.status).toBe(500);
    expect(mockLogError).toHaveBeenCalled();
  });

  it('POST sempre retorna 403', async () => {
    const res = await POST();
    expect(res.status).toBe(403);
  });
});
