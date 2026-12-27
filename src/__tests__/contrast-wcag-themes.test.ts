import { describe, it, expect } from '@jest/globals';
import { contrastRatio } from './contrastWcagTestKit';
import { lightThemeCases, darkThemeCases } from './contrastWcagThemeCases';

describe('WCAG Contrast Validation — Light & Dark Themes', () => {
  it.each([...lightThemeCases, ...darkThemeCases])(
    '$name',
    ({ foreground, background, minRatio }) => {
      const ratio = contrastRatio(foreground, background);
      expect(ratio).toBeGreaterThanOrEqual(minRatio);
    },
  );
});
