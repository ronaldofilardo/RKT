import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..', '..');

function listTsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === '__tests__' || entry.name === 'api' ? [] : listTsxFiles(full);
    }
    return entry.name.endsWith('.tsx') && !/\.(test|spec)\./.test(entry.name) ? [full] : [];
  });
}

function scanMatches(dirs: string[], re: RegExp, excludeFile?: string): string[] {
  return dirs.flatMap((relDir) =>
    listTsxFiles(path.join(ROOT, relDir)).flatMap((file) => {
      const rel = path.relative(ROOT, file).replace(/\\/g, '/');
      if (excludeFile && rel === excludeFile) return [];
      const content = readFileSync(file, 'utf8');
      return [...content.matchAll(new RegExp(re.source, re.flags))].map((m) => `${rel}: ${m[0]}`);
    }),
  );
}

describe('guard: Hallmark UI floor & RULES.md §10', () => {
  it('não permite transition-all em arquivos TSX de UI', () => {
    expect(scanMatches(['src/app', 'src/components'], /\btransition-all\b/g)).toEqual([]);
  });

  it('não permite min-h-screen nem h-screen em arquivos TSX de UI', () => {
    expect(scanMatches(['src/app', 'src/components'], /\b(?:min-h-screen|h-screen)\b/g)).toEqual([]);
  });

  it('não permite cores Tailwind stock em nenhum arquivo TSX de UI (RULES.md §10)', () => {
    expect(scanMatches(['src/app', 'src/components'], /\b(?:bg|text|border|ring)-(?:sky|emerald|indigo|violet|purple|blue|red|amber|yellow|green|orange|pink|rose|cyan|teal)-\d+/g)).toEqual([]);
  });

  it('não permite border-white/*, divide-white/* nem bg-white/5|10 em TSX de UI', () => {
    expect(scanMatches(['src/app', 'src/components'], /\b(?:border|divide)-white\/\d+|\bbg-white\/(?:5|10)\b/g)).toEqual([]);
  });

  it('não permite tipografia abaixo de 12px (text-[7..11px]) em arquivos TSX de UI', () => {
    expect(scanMatches(['src/app', 'src/components'], /\btext-\[(?:7|8|9|10|11)px\]/g)).toEqual([]);
  });

  it('não permite tracked-caps (uppercase + tracking-wide/wider/widest) em arquivos TSX de UI', () => {
    expect(scanMatches(['src/app', 'src/components'], /uppercase[^"'`]*tracking-(?:wide|wider|widest)|tracking-(?:wide|wider|widest)[^"'`]*uppercase/g)).toEqual([]);
  });

  it('não permite emoji 🎾 em arquivos TSX de UI (usar TennisBallIcon/ServerBallIndicator)', () => {
    expect(scanMatches(['src/app', 'src/components'], /🎾/g)).toEqual([]);
  });

  it('não permite role="tablist" manual fora de src/components/ui/tabs.tsx', () => {
    expect(scanMatches(['src/app', 'src/components'], /role="tablist"/g, 'src/components/ui/tabs.tsx')).toEqual([]);
  });

  it('não permite hex literal em --court-pill-*-text nos tokens CSS', () => {
    const cssFiles = ['dark-theme.css', 'light-theme-class.css', 'light-theme-media.css'];
    const hits = cssFiles.flatMap((name) => {
      const text = readFileSync(path.join(ROOT, 'src/app/css/tokens', name), 'utf8');
      return [...text.matchAll(/--court-pill-(?:clay|grass|hard)-text:\s*[^;]*#[^;]*/g)].map((m) => `${name}: ${m[0]}`);
    });
    expect(hits).toEqual([]);
  });
});
