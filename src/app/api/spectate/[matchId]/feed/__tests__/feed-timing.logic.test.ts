import { createFeedTimer } from '../feed-timing.logic';
import { logger } from '@/lib/logger';

describe('createFeedTimer', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('gera header Server-Timing com etapas medidas e total', async () => {
    const timer = createFeedTimer();
    await timer.measure('auth', async () => 'ok');
    await timer.measure('agg', async () => 'ok');
    const header = timer.headerValue();
    expect(header).toContain('auth;dur=');
    expect(header).toContain('agg;dur=');
    expect(header).toContain('total;dur=');
  });

  it('não registra aviso abaixo de 1 s e registra quando total >= 1 s', async () => {
    const warnSpy = jest.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const nowSpy = jest.spyOn(performance, 'now');
    nowSpy.mockReturnValueOnce(0).mockReturnValueOnce(200);
    createFeedTimer().logIfSlow('m1');
    expect(warnSpy).not.toHaveBeenCalled();

    nowSpy.mockReturnValueOnce(0).mockReturnValueOnce(1500);
    createFeedTimer().logIfSlow('m2');
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('[spectate/feed] lento'));
  });
});
