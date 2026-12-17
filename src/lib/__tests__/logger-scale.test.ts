import { logger } from '@/lib/logger';
import { resolveLogLevel, shouldLog } from '@/lib/logger-dev-env';

describe('logger escala e LOG_LEVEL', () => {
  const originalEnv = process.env.NODE_ENV;
  const originalLevel = process.env.LOG_LEVEL;
  const env = process.env as Record<string, string | undefined>;

  afterEach(() => {
    env.NODE_ENV = originalEnv;
    env.LOG_LEVEL = originalLevel;
    jest.restoreAllMocks();
  });

  it('não executa JSON.stringify em pointLogger.received e newStateSets fora de development', () => {
    const stringifySpy = jest.spyOn(JSON, 'stringify');
    logger.point.received({ sequenceNumber: 1, type: 'ACE' });
    logger.point.newStateSets([{ player1: 6, player2: 4 }]);
    expect(stringifySpy).not.toHaveBeenCalled();
  });

  it('usa warn como padrão em production e suprime logger.info', () => {
    env.NODE_ENV = 'production';
    delete env.LOG_LEVEL;
    const infoSpy = jest.spyOn(console, 'info').mockImplementation();

    expect(resolveLogLevel()).toBe('warn');
    expect(shouldLog('info')).toBe(false);
    logger.info('ruído em prod');
    expect(infoSpy).not.toHaveBeenCalled();
  });

  it('permite logger.info quando LOG_LEVEL=info mesmo em production', () => {
    env.NODE_ENV = 'production';
    env.LOG_LEVEL = 'info';
    const infoSpy = jest.spyOn(console, 'info').mockImplementation();

    expect(resolveLogLevel()).toBe('info');
    logger.info('habilitado');
    expect(infoSpy).toHaveBeenCalledWith('habilitado');
  });
});
