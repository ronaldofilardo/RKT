import { logPrismaSchemaDrift } from '../prisma-error.logic';
import { logger } from '../logger';

describe('logPrismaSchemaDrift', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['P2021', 'P2022'])('registra log estruturado [DB_SCHEMA_DRIFT] para código %s', (code) => {
    const spy = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
    const err = { code, meta: { column: 'users.onboardedAt' }, clientVersion: '5.22.0' };

    expect(logPrismaSchemaDrift(err)).toBe(true);
    expect(spy).toHaveBeenCalledWith('[DB_SCHEMA_DRIFT]', {
      code,
      meta: { column: 'users.onboardedAt' },
      clientVersion: '5.22.0',
    });
  });

  it.each([
    [{ code: 'P2002', meta: { target: ['email'] } }],
    [new Error('generic failure')],
    [null],
  ])('ignora erro não relacionado a schema drift: %j', (err) => {
    const spy = jest.spyOn(logger, 'error').mockImplementation(() => undefined);

    expect(logPrismaSchemaDrift(err)).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});
