import { postStaffIndication } from '../responsavel-api.logic';

describe('postStaffIndication', () => {
  afterEach(() => {
    delete (global as { fetch?: unknown }).fetch;
  });

  it('desenvelopa payload { data: { kind, inviteUrl } } retornado pela API', async () => {
    (global as { fetch?: unknown }).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { kind: 'EXTERNAL_COACH', inviteUrl: 'https://rkt.app/signup?perfil=TREINADOR&convite=abc' },
      }),
    });

    const res = await postStaffIndication('p-1', { kind: 'EXTERNAL_COACH', coachName: 'Coach' });

    expect(res.ok).toBe(true);
    expect(res.ok && res.data.kind).toBe('EXTERNAL_COACH');
    expect(res.ok && res.data.inviteUrl).toBe('https://rkt.app/signup?perfil=TREINADOR&convite=abc');
  });
});
