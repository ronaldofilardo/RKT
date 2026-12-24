jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
}));

jest.mock('@/app/api/suporte/financeiro/plans/plans.logic', () => ({
  listAllPlansLogic: jest.fn(),
  updateOrCreatePlanLogic: jest.fn(),
  UpsertPlanSchema: {
    parse: jest.fn((input) => input),
  },
}));

jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { listAllPlansLogic, updateOrCreatePlanLogic } from '@/app/api/suporte/financeiro/plans/plans.logic';
import { getActor } from '@/services/accessService';
import { makeAuthHeaders } from '@/test-helpers/auth';

const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;
const mockListAllPlansLogic = listAllPlansLogic as jest.MockedFunction<typeof listAllPlansLogic>;
const mockUpdateOrCreatePlanLogic = updateOrCreatePlanLogic as jest.MockedFunction<typeof updateOrCreatePlanLogic>;

describe('Admin Plans API (/api/admin/plans)', () => {
  let adminHeaders: Record<string, string>;

  beforeAll(async () => {
    adminHeaders = await makeAuthHeaders('admin-1', 'ADMIN');
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetActor.mockResolvedValue({
      userId: 'admin-1',
      isActive: true,
      canOperate: true,
      memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
      athletePlayerId: null,
      athleteCtIds: [],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    });
  });

  it('GET retorna lista de planos com status 200 para ADMIN', async () => {
    mockListAllPlansLogic.mockResolvedValueOnce({ items: [{ id: 'PRO', name: 'Plano Pro' } as any] });
    const req = new NextRequest('http://localhost/api/admin/plans', { headers: adminHeaders });
    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items).toHaveLength(1);
  });

  it('POST cria plano com status 201 para ADMIN', async () => {
    mockUpdateOrCreatePlanLogic.mockResolvedValueOnce({ ok: true, plan: { id: 'NEW' } as any });
    const req = new NextRequest('http://localhost/api/admin/plans', {
      method: 'POST',
      headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ tierCode: 'NEW', name: 'Novo Plano', target: 'ATLETA_INDEPENDENTE', monthlyPrice: 50, yearlyPrice: 500 }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
  });
});
