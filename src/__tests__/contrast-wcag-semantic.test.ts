import { describe, it, expect } from '@jest/globals';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { contrastRatio } from './contrastWcagTestKit';
import { lightThemeCases, darkThemeCases } from './contrastWcagThemeCases';
import { semanticCases, courtBadgeCases } from './contrastWcagSemanticCases';

const allTestCases = [
  ...lightThemeCases,
  ...darkThemeCases,
  ...semanticCases,
  ...courtBadgeCases,
];

describe('WCAG Contrast Validation — Semantic, Badges & Parity', () => {
  it.each([...semanticCases, ...courtBadgeCases])(
    '$name',
    ({ foreground, background, minRatio }) => {
      const ratio = contrastRatio(foreground, background);
      expect(ratio).toBeGreaterThanOrEqual(minRatio);
    },
  );

  it('should have no test cases below WCAG AAA (7:1) for score digits', () => {
    const scoreDigitTests = allTestCases.filter(
      (tc) =>
        tc.description.includes('score') ||
        tc.description.includes('accent') ||
        tc.description.includes('Past set'),
    );
    const failed = scoreDigitTests.filter(
      (tc) => contrastRatio(tc.foreground, tc.background) < 7,
    );
    expect(failed).toHaveLength(0);
  });

  it('should have no test cases below WCAG AA (4.5:1) for court badges', () => {
    const badgeTests = allTestCases.filter((tc) => tc.description.includes('badge'));
    const failed = badgeTests.filter(
      (tc) => contrastRatio(tc.foreground, tc.background) < 4.5,
    );
    expect(failed).toHaveLength(0);
  });

  it('keeps light-theme-class.css and light-theme-media.css telemetry tokens in parity', () => {
    const extractVars = (file: string) => {
      const css = readFileSync(path.resolve(__dirname, '..', 'app', 'css', 'tokens', file), 'utf8');
      const matches = css.matchAll(/(--telemetry-[a-z0-9-]+)\s*:\s*([^;]+);/g);
      return Object.fromEntries(Array.from(matches, (m) => [m[1], m[2].trim()]));
    };
    expect(extractVars('light-theme-class.css')).toEqual(extractVars('light-theme-media.css'));
  });
});
