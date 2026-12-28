import fs from 'fs';
import path from 'path';

const ROOTS = ['src/app', 'src/components'];

function collectSourceFiles(dir: string): string[] {
  const full = path.join(process.cwd(), dir);
  if (!fs.existsSync(full)) return [];
  const entries = fs.readdirSync(full, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === '__tests__' ? [] : collectSourceFiles(rel);
    }
    return /\.(tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.test.ts') && !entry.name.endsWith('.test.tsx')
      ? [rel]
      : [];
  });
}

function findMatches(pattern: RegExp): string[] {
  const files = ROOTS.flatMap(collectSourceFiles);
  return files.flatMap((rel) => {
    const lines = fs.readFileSync(path.join(process.cwd(), rel), 'utf8').split(/\r?\n/);
    return lines.flatMap((line, idx) => (pattern.test(line) ? [`${rel}:${idx + 1}: ${line.trim()}`] : []));
  });
}

describe('Design guardrails — dual-theme contrast & valid Tailwind utilities', () => {
  it('não combina bg-telemetry-volt com text-black sem prefixo dark:', () => {
    expect(findMatches(/(?:bg-telemetry-volt[^\n]*?(?<!dark:)text-black\b|(?<!dark:)text-black\b[^\n]*?bg-telemetry-volt\b)/)).toEqual([]);
  });

  it('não usa border-l-3 (inexistente no Tailwind v3)', () => {
    expect(findMatches(/\bborder-l-3\b/)).toEqual([]);
  });

  it('não monta classe de borda Tailwind dinâmica com rgb(var(--telemetry-${', () => {
    expect(findMatches(/border-\[rgb\(var\(--telemetry-\$\{/)).toEqual([]);
  });

  it('não deixa hover:bg-white/ truncado sem opacidade', () => {
    expect(findMatches(/hover:bg-white\/(?![\d\[])/)).toEqual([]);
  });

  it('não usa py-0.2 (inexistente no Tailwind v3)', () => {
    expect(findMatches(/\bpy-0\.2\b/)).toEqual([]);
  });

  it('não usa transition-all (prefira propriedades explícitas)', () => {
    expect(findMatches(/\btransition-all\b/)).toEqual([]);
  });

  it('não usa min-h-screen (prefira min-h-dvh para mobile)', () => {
    expect(findMatches(/\bmin-h-screen\b/)).toEqual([]);
  });
});
