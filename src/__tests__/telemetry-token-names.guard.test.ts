import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const VALID_TELEMETRY_KEYS = new Set([
  'base', 'card', 'surface', 'elevated', 'active', 'border', 'volt',
  'blue', 'blue-light', 'orange', 'orange-light', 'error', 'alert', 'alert-light',
  'purple', 'text-primary', 'text-secondary', 'text-muted',
  'score-main', 'score-secondary', 'score-accent', 'score-winner',
  'court-clay', 'court-grass', 'court-hard',
]);

const TOKEN_RE = /\b(?:bg|text|border|ring|from|to|via|divide|fill|stroke)-telemetry-([a-z0-9-]+)(?:\/[0-9]+)?/g;
const BARE_BORDER_RE = /\bborder-telemetry-border(?![/])/g;
const BAD_HOVER_RE = /\b(?:hover:text-white|hover:bg-telemetry-blue-light)\b/g;

function listUiFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === '__tests__' || entry.name === 'api' ? [] : listUiFiles(full);
    }
    return /\.(tsx)$/.test(entry.name) && !/\.(test|spec)\./.test(entry.name) ? [full] : [];
  });
}

function scanAll(re: RegExp, filter?: (m: RegExpExecArray) => boolean): string[] {
  const root = path.resolve(__dirname, '..', '..');
  const files = [...listUiFiles(path.join(root, 'src', 'app')), ...listUiFiles(path.join(root, 'src', 'components'))];
  return files.flatMap((file) => {
    const text = readFileSync(file, 'utf8');
    const rel = path.relative(root, file).replace(/\\/g, '/');
    const out: string[] = [];
    for (const m of text.matchAll(new RegExp(re.source, re.flags))) {
      if (!filter || filter(m)) out.push(`${rel}: ${m[0]}`);
    }
    return out;
  });
}

describe('guard: nomes de tokens telemetry-* e contraste dual-theme', () => {
  it('não permite classes *-telemetry-* inexistentes em tailwind.config.ts', () => {
    expect(scanAll(TOKEN_RE, (m) => !VALID_TELEMETRY_KEYS.has(m[1]))).toEqual([]);
  });

  it('não permite border-telemetry-border sem opacidade em TSX', () => {
    expect(scanAll(BARE_BORDER_RE)).toEqual([]);
  });

  it('não permite hover:text-white nem hover:bg-telemetry-blue-light em TSX', () => {
    expect(scanAll(BAD_HOVER_RE)).toEqual([]);
  });
});
