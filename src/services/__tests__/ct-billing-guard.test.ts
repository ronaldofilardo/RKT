import {
  resolveCtAccessLevel,
  assertCtWritable,
  hasActiveLinkedCtAccess,
  invalidateCtAccessCache,
} from '../ct-billing-guard';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: {
      findUnique: jest.fn(),
    },
  },
}));

const mockFindUnique = prisma.trainingCenter.findUnique as jest.Mock;
const OLD_DATE = new Date('2025-01-01T00:00:00Z');
const RECENT_DATE = new Date();

describe('ct-billing-guard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    invalidateCtAccessCache();
  });

  it('retorna NOT_FOUND quando o CT não existe', async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    const level = await resolveCtAccessLevel('ct-inexistente');
    expect(level).toBe('NOT_FOUND');
  });

  it('retorna EXEMPT quando o CT está isento mesmo após 30 dias', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: true,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const level = await resolveCtAccessLevel('ct-isento');
    expect(level).toBe('EXEMPT');
  });

  it('retorna FULL quando o CT possui assinatura ativa', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: false,
      createdAt: OLD_DATE,
      subscriptions: [{ id: 'sub-1', status: 'ACTIVE', pastDueSince: null }],
    });
    const level = await resolveCtAccessLevel('ct-ativo');
    expect(level).toBe('FULL');
  });

  it('retorna FULL quando o CT está dentro da degustação de 30 dias', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: false,
      createdAt: RECENT_DATE,
      subscriptions: [],
    });
    const level = await resolveCtAccessLevel('ct-trial');
    expect(level).toBe('FULL');
  });

  it('retorna READ_ONLY quando a degustação de 30 dias expirou sem assinatura', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: false,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const level = await resolveCtAccessLevel('ct-expirado');
    expect(level).toBe('READ_ONLY');
  });

  it('assertCtWritable retorna 403 READ_ONLY_MODE quando o CT está expirado', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: false,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const res = await assertCtWritable('ct-expirado');
    expect(res?.status).toBe(403);
    const json = await res?.json();
    expect(json.error).toBe('READ_ONLY_MODE');
  });

  it('assertCtWritable retorna null quando o CT está isento', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: true,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const res = await assertCtWritable('ct-isento');
    expect(res).toBeNull();
  });

  it('hasActiveLinkedCtAccess retorna false se o CT do treinador expirou', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: false,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const allowed = await hasActiveLinkedCtAccess([
      { kind: 'TREINADOR', ctId: 'ct-expirado', status: 'ACTIVE' },
    ]);
    expect(allowed).toBe(false);
  });

  it('hasActiveLinkedCtAccess retorna true se o CT do treinador está isento', async () => {
    mockFindUnique.mockResolvedValueOnce({
      billingExempt: true,
      createdAt: OLD_DATE,
      subscriptions: [],
    });
    const allowed = await hasActiveLinkedCtAccess([
      { kind: 'TREINADOR', ctId: 'ct-isento', status: 'ACTIVE' },
    ]);
    expect(allowed).toBe(true);
  });
});
