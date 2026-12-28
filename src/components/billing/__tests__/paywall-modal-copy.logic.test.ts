import { resolvePaywallModalCopy } from '../paywall-modal-copy.logic';

describe('resolvePaywallModalCopy', () => {
  test.each(['FREE_TRIAL', 'LAST_FREE', 'EXPIRED'] as const)(
    '%s usa regra canônica e linguagem simples sem jargão D+60/carência fria',
    (status) => {
      const copy = resolvePaywallModalCopy(status);
      expect(copy.subtitle).toContain('3 partidas ou 30 dias, o que acontecer primeiro');
      expect(copy.subtitle).not.toMatch(/D\+60|carência fria|D\+30/i);
    },
  );
});
