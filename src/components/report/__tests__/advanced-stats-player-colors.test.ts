import { resolvePlayerPairHex } from '../advanced-stats-premium-shared';
import { MATCH_WINNER_TEXT, NEUTRAL_TEXT } from '@/components/ui/player-color.logic';

describe('resolvePlayerPairHex', () => {
  test.each([
    ['P1 destacado (dark)', MATCH_WINNER_TEXT, NEUTRAL_TEXT, 'dark', '#CCFF00', '#F8FAFC', true, false],
    ['P2 destacado (dark)', NEUTRAL_TEXT, MATCH_WINNER_TEXT, 'dark', '#F8FAFC', '#CCFF00', false, true],
    ['nenhum destacado (dark)', NEUTRAL_TEXT, NEUTRAL_TEXT, 'dark', '#F8FAFC', '#F8FAFC', false, false],
    ['P1 destacado (light)', MATCH_WINNER_TEXT, NEUTRAL_TEXT, 'light', '#0F5003', '#475569', true, false],
    ['P2 destacado (light)', NEUTRAL_TEXT, MATCH_WINNER_TEXT, 'light', '#475569', '#0F5003', false, true],
    ['ambos destacados (dark)', MATCH_WINNER_TEXT, MATCH_WINNER_TEXT, 'dark', '#CCFF00', '#CCFF00', true, true],
  ] as const)(
    '%s',
    (_label, p1Class, p2Class, theme, expectedP1, expectedP2, expectedP1Hi, expectedP2Hi) => {
      const result = resolvePlayerPairHex(p1Class, p2Class, theme);
      expect(result).toEqual({
        p1Hex: expectedP1,
        p2Hex: expectedP2,
        p1Highlighted: expectedP1Hi,
        p2Highlighted: expectedP2Hi,
      });
    },
  );
});
