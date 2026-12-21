import { BILLING_PLANS } from '@/core/billing/billing-plans';

const mockFetchAllPlans = jest.fn();

jest.mock('@/core/billing/plans-repository', () => ({
  fetchAllPlans: () => mockFetchAllPlans(),
}));

import { GET } from '../route';

describe('GET /api/public/plans', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 200 com items e header Cache-Control', async () => {
    mockFetchAllPlans.mockResolvedValueOnce(BILLING_PLANS);

    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=600',
    );
    expect(json.items).toEqual(BILLING_PLANS);
  });

  it('delega erro inesperado para reportApiError', async () => {
    mockFetchAllPlans.mockRejectedValueOnce(new Error('DB offline'));

    const response = await GET();

    expect(response.status).toBe(500);
  });
});
