jest.mock('../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _perm: string, _ctx: unknown, handler: () => Promise<Response>) => handler()),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: { trainingCenter: { findUnique: jest.fn() } },
}));

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../_logic';

function makeReq() {
  return new NextRequest('http://localhost/api/gestor/contract');
}

describe('GET /api/gestor/contract', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getGestorCtId as jest.Mock).mockResolvedValue('ct-123');
  });

  it('retorna 403 quando gestor não encontrado', async () => {
    (getGestorCtId as jest.Mock).mockResolvedValue(null);
    const res = await GET(makeReq());
    expect(res.status).toBe(403);
  });

  it('retorna 404 quando CT não existe', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await GET(makeReq());
    expect(res.status).toBe(404);
  });

  it('retorna HTML com CNPJ formatado e dados do clube', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      name: 'Clube Alpha',
      legalName: 'Alpha Esportes Ltda',
      cnpj: '12345678000190',
      email: 'contato@alpha.com',
      phone: '41999999999',
      address: { rua: 'Rua A', numero: '100', cidade: 'Curitiba', estado: 'PR' },
      legalRepName: 'Carlos Silva',
      legalRepCpf: '11122233344',
    });

    const res = await GET(makeReq());
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');

    const html = await res.text();
    expect(html).toContain('12.345.678/0001-90');
    expect(html).toContain('Alpha Esportes Ltda');
    expect(html).toContain('Rua A, 100, Curitiba, PR');
  });

  it('escapa caracteres HTML maliciosos para prevenir XSS', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      name: '<script>alert(1)</script>',
      legalName: null,
      cnpj: null,
      email: null,
      phone: null,
      address: null,
      legalRepName: '<img src=x onerror=alert(2)>',
      legalRepCpf: null,
    });

    const res = await GET(makeReq());
    const html = await res.text();
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror=alert(2)>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
