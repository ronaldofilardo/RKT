jest.mock('../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _perm: string, _ctx: unknown, handler: () => Promise<Response>) => handler()),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn() },
    legalAcceptance: { findFirst: jest.fn() },
  },
}));

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../_logic';

const makeReq = () => new NextRequest('http://localhost/api/gestor/contract');

const baseClub = {
  name: 'Clube Alpha',
  legalName: 'Alpha Esportes Ltda',
  cnpj: '12345678000190',
  email: 'contato@alpha.com',
  phone: '41999999999',
  address: { rua: 'Rua A', numero: '100', cidade: 'Curitiba', estado: 'PR' },
};

describe('GET /api/gestor/contract', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getGestorCtId as jest.Mock).mockResolvedValue('ct-123');
    (prisma.legalAcceptance.findFirst as jest.Mock).mockResolvedValue(null);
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

  it('retorna contrato A.1 sem placeholders e sem representante em CONTRATANTE', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue(baseClub);
    (prisma.legalAcceptance.findFirst as jest.Mock).mockResolvedValue({
      acceptedAt: new Date('2026-11-20T14:30:00Z'),
      documentVersion: '1.0',
      legalRepName: 'Carlos Silva',
      legalRepCpf: '11122233344',
      user: { name: 'Carlos Silva', email: 'carlos@alpha.com', cpf: '11122233344' },
    });

    const res = await GET(makeReq());
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('/brand/logo.webp');
    expect(html).toContain('BE SMART LTDA');
    expect(html).toContain('55.405.487/0001-84');
    expect(html).not.toContain('00.000.000/0000-00');
    expect(html).not.toContain('RKT Tecnologia Esportiva');
    expect(html).toContain('12.345.678/0001-90');
    expect(html).not.toContain('CPF Rep.:');
    expect(html).toContain('ACEITE DIGITAL');
    expect(html).toContain('Carlos Silva');
    expect(html).toContain('11122233344');
    expect(html).toContain('Cláusula 1');
  });

  it('exibe fallback em ACEITE DIGITAL quando aceite ainda não foi registrado', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue(baseClub);
    const res = await GET(makeReq());
    const html = await res.text();
    expect(html).toContain('ACEITE DIGITAL');
    expect(html).toContain('Aceite digital ainda não registrado.');
  });

  it('escapa caracteres HTML maliciosos para prevenir XSS', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      ...baseClub,
      name: '<script>alert(1)</script>',
    });
    (prisma.legalAcceptance.findFirst as jest.Mock).mockResolvedValue({
      acceptedAt: new Date('2026-11-20T14:30:00Z'),
      documentVersion: '1.0',
      legalRepName: '<img src=x onerror=alert(2)>',
      legalRepCpf: null,
      user: { name: '<img src=x onerror=alert(2)>', email: null, cpf: null },
    });

    const res = await GET(makeReq());
    const html = await res.text();
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror=alert(2)>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
