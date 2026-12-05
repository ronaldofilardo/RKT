import { normalizeNeonPoolerUrl } from '../normalize-neon-url';

describe('normalizeNeonPoolerUrl', () => {
  it('remove channel_binding e adiciona pgbouncer, connect_timeout e connection_limit no pooler Neon', () => {
    const raw =
      'postgresql://rkt_app:secret@ep-test-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
    const result = new URL(normalizeNeonPoolerUrl(raw));

    expect(result.searchParams.has('channel_binding')).toBe(false);
    expect(result.searchParams.get('sslmode')).toBe('require');
    expect(result.searchParams.get('pgbouncer')).toBe('true');
    expect(result.searchParams.get('connect_timeout')).toBe('15');
    expect(result.searchParams.get('connection_limit')).toBe('5');
  });

  it('eleva connection_limit=1 para 5 e preserva valores >= 2', () => {
    const withOne =
      'postgresql://rkt_app:secret@ep-test-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=1';
    const withThree =
      'postgresql://rkt_app:secret@ep-test-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&connect_timeout=30&connection_limit=3';

    expect(new URL(normalizeNeonPoolerUrl(withOne)).searchParams.get('connection_limit')).toBe('5');
    const resThree = new URL(normalizeNeonPoolerUrl(withThree));
    expect(resThree.searchParams.get('pgbouncer')).toBe('true');
    expect(resThree.searchParams.get('connect_timeout')).toBe('30');
    expect(resThree.searchParams.get('connection_limit')).toBe('3');
  });

  it('mantém inalteradas URLs locais ou diretas sem -pooler', () => {
    const local = 'postgresql://postgres:pass@localhost:5432/racket_mvp';
    const direct = 'postgresql://neondb_owner:pass@ep-test.sa-east-1.aws.neon.tech/neondb?sslmode=require';

    expect(normalizeNeonPoolerUrl(local)).toBe(local);
    expect(normalizeNeonPoolerUrl(direct)).toBe(direct);
  });
});
