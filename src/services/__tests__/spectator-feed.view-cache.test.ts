import type { SpectatorView } from '@/core/spectate';
import { clearSpectatorViewCache, getOrBuildSpectatorView } from '../spectator-feed.view-cache';

const fakeView = (label: string) => ({ match: { id: 'm1', sides: [{ label, members: [] }, { label: 'B', members: [] }] } }) as unknown as SpectatorView;

describe('spectator-feed.view-cache', () => {
  beforeEach(() => clearSpectatorViewCache());

  it('coalesce chamadas simultâneas com a mesma chave em um único build', async () => {
    const build = jest.fn(async () => {
      await new Promise((r) => setTimeout(r, 10));
      return fakeView('Ana');
    });

    const [a, b] = await Promise.all([
      getOrBuildSpectatorView({ matchId: 'm1', rev: 'r1', isViewerDirectlyInvolved: false, build, nowMs: 1000 }),
      getOrBuildSpectatorView({ matchId: 'm1', rev: 'r1', isViewerDirectlyInvolved: false, build, nowMs: 1000 }),
    ]);
    expect(build).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('separa entradas por isViewerDirectlyInvolved (LGPD/ECA)', async () => {
    const buildPublic = jest.fn(async () => fakeView('Atleta #123456'));
    const buildInvolved = jest.fn(async () => fakeView('Ana Silva'));

    const pub = await getOrBuildSpectatorView({ matchId: 'm1', rev: 'r1', isViewerDirectlyInvolved: false, build: buildPublic, nowMs: 1000 });
    const inv = await getOrBuildSpectatorView({ matchId: 'm1', rev: 'r1', isViewerDirectlyInvolved: true, build: buildInvolved, nowMs: 1000 });

    expect(buildPublic).toHaveBeenCalledTimes(1);
    expect(buildInvolved).toHaveBeenCalledTimes(1);
    expect(pub?.match.sides[0].label).toBe('Atleta #123456');
    expect(inv?.match.sides[0].label).toBe('Ana Silva');
  });

  it('remove entrada em caso de erro e expira após TTL', async () => {
    const failBuild = jest.fn()
      .mockRejectedValueOnce(new Error('db down'))
      .mockResolvedValueOnce(fakeView('OK'))
      .mockResolvedValueOnce(fakeView('REBUILT'));
    await expect(getOrBuildSpectatorView({ matchId: 'm1', rev: 'r2', build: failBuild, nowMs: 1000 })).rejects.toThrow('db down');
    const retry = await getOrBuildSpectatorView({ matchId: 'm1', rev: 'r2', build: failBuild, nowMs: 1001 });
    expect(retry?.match.sides[0].label).toBe('OK');
    expect(failBuild).toHaveBeenCalledTimes(2);

    await getOrBuildSpectatorView({ matchId: 'm1', rev: 'r2', build: failBuild, nowMs: 35_000 });
    expect(failBuild).toHaveBeenCalledTimes(3);
  });
});
