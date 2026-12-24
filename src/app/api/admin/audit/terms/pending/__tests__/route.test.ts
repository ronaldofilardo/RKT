import { NextRequest, NextResponse } from 'next/server';
import { GET } from '../route';
import { listPendingTermsUsers } from '@/services/audit-terms-read.service';
import { withAuditReadGuard } from '../../../audit-route-guard.logic';

jest.mock('@/services/audit-terms-read.service', () => ({
  listPendingTermsUsers: jest.fn(),
}));

jest.mock('../../../audit-route-guard.logic', () => ({
  withAuditReadGuard: jest.fn(),
}));

const mockListPending = listPendingTermsUsers as jest.MockedFunction<typeof listPendingTermsUsers>;
const mockGuard = withAuditReadGuard as jest.MockedFunction<typeof withAuditReadGuard>;

function buildRequest(query = ''): NextRequest {
  return new NextRequest(`http://localhost:3000/api/admin/audit/terms/pending${query}`);
}

describe('GET /api/admin/audit/terms/pending', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna resposta do guard quando acesso é negado (401/403)', async () => {
    mockGuard.mockResolvedValue(NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 }));

    const res = await GET(buildRequest('?kind=TERMOS'));

    expect(res.status).toBe(403);
    expect(mockListPending).not.toHaveBeenCalled();
  });

  it('retorna resposta do guard quando query é inválida (400)', async () => {
    mockGuard.mockResolvedValue(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));

    const res = await GET(buildRequest('?kind=INVALIDO'));

    expect(res.status).toBe(400);
    expect(mockListPending).not.toHaveBeenCalled();
  });

  it('lista contas pendentes e retorna 200 com { data }', async () => {
    const query = { kind: 'TERMOS', page: 1, limit: 20 };
    const payload = { items: [{ userId: 'u-1', name: 'Ana' }], total: 1, page: 1, limit: 20 };
    mockListPending.mockResolvedValue(payload as never);
    mockGuard.mockImplementation(async (_req, _schema, handler) =>
      handler({ actor: { userId: 'admin-1' } } as never, query as never),
    );

    const res = await GET(buildRequest('?kind=TERMOS&page=1&limit=20'));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockListPending).toHaveBeenCalledWith(query);
    expect(body).toEqual({ data: payload });
  });
});
