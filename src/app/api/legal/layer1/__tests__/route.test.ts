import { NextRequest } from 'next/server';

const mockGetUser = jest.fn();
const mockHasAccepted = jest.fn();
const mockRecord = jest.fn().mockResolvedValue(undefined);

jest.mock('@/lib/auth-credentials.logic', () => ({ getAccessUserFromRequest: () => mockGetUser() }));
jest.mock('@/services/terms-layer1.service', () => ({
  hasAcceptedLayer1Terms: (...args: unknown[]) => mockHasAccepted(...args),
  recordLayer1TermsAcceptance: (...args: unknown[]) => mockRecord(...args),
}));

import { GET, POST } from '../route';

describe('/api/legal/layer1', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET retorna status de aceite para usuário autenticado', async () => {
    mockGetUser.mockResolvedValue({ id: 'u1' });
    mockHasAccepted.mockResolvedValue(false);
    const res = await GET(new NextRequest('http://localhost/api/legal/layer1'));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(expect.objectContaining({ accepted: false }));
  });

  it('POST rejeita com 400 quando acceptTerms não é true', async () => {
    mockGetUser.mockResolvedValue({ id: 'u1' });
    const req = new NextRequest('http://localhost/api/legal/layer1', {
      method: 'POST',
      body: JSON.stringify({ acceptTerms: false }),
      headers: { 'Content-Type': 'application/json' },
    });
    expect((await POST(req)).status).toBe(400);
    expect(mockRecord).not.toHaveBeenCalled();
  });

  it('POST registra aceite REACCEPT quando acceptTerms=true', async () => {
    mockGetUser.mockResolvedValue({ id: 'u1' });
    const req = new NextRequest('http://localhost/api/legal/layer1', {
      method: 'POST',
      body: JSON.stringify({ acceptTerms: true }),
      headers: { 'Content-Type': 'application/json' },
    });
    expect((await POST(req)).status).toBe(200);
    expect(mockRecord).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1', origin: 'REACCEPT' }));
  });
});
