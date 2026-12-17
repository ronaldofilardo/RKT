import { NextRequest, NextResponse } from 'next/server';

const mockWithAccessHandler = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
  withUserHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/match-events', () => ({ emitMatchEvent: jest.fn() }));
jest.mock('../route.logic', () => ({ reportPointRouteFailure: jest.fn() }));
jest.mock('../route-parse.logic', () => ({ parsePointRequestBody: jest.fn() }));
jest.mock('../route-transaction.logic', () => ({ runPointTransaction: jest.fn() }));

import { POST } from '../route';
import { checkConcurrencyLimit, releaseConcurrencySlot } from '@/lib/concurrency-limiter';

describe('POST /api/matches/[id]/point — liberação de concorrência em 401', () => {
  beforeEach(() => jest.clearAllMocks());

  it('libera o slot de concorrência quando withAccessHandler nega acesso (401) sem chamar callback', async () => {
    mockWithAccessHandler.mockResolvedValue(NextResponse.json({ error: 'FORBIDDEN' }, { status: 401 }));

    const req = new NextRequest('http://localhost/api/matches/match-leak/point', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.1' },
    });

    const res = await POST(req, { params: Promise.resolve({ id: 'match-leak' }) });
    expect(res.status).toBe(401);

    const nextCheck = await checkConcurrencyLimit('match-leak:10.0.0.1', 'POST:/api/matches/[id]/point');
    expect(nextCheck.allowed).toBe(true);
    expect(nextCheck.current).toBe(1);
    releaseConcurrencySlot('match-leak:10.0.0.1', 'POST:/api/matches/[id]/point');
  });
});
