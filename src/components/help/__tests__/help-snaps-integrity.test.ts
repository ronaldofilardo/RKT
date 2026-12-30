import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { HELP_REFERENCIA_META } from '@content/help/referencia-meta';

interface SnapRef {
  file: string;
  src: string;
  alt: string;
  hasPending: boolean;
}

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'help');
const PUBLIC_DIR = path.join(ROOT, 'public');
const ACADEMY_IMG_DIR = path.join(PUBLIC_DIR, 'images', 'academy');

function readAttr(tag: string, name: string): string {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return match?.[1] ?? '';
}

function collectMdxPaths(): string[] {
  return readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((dir) => {
      const fullDir = path.join(CONTENT_DIR, dir.name);
      return readdirSync(fullDir, { withFileTypes: true })
        .filter((file) => file.isFile() && file.name.endsWith('.mdx'))
        .map((file) => path.join(fullDir, file.name));
    });
}

function extractSnaps(filePath: string): SnapRef[] {
  const rel = path.relative(CONTENT_DIR, filePath).replace(/\\/g, '/');
  const content = readFileSync(filePath, 'utf8');
  const tags = content.match(/<Snap\b[\s\S]*?\/>/g) ?? [];
  return tags.map((tag) => ({
    file: rel,
    src: readAttr(tag, 'src'),
    alt: readAttr(tag, 'alt'),
    hasPending: /\bpending(?:\s|=|\/|$)/.test(tag),
  }));
}

const SNAP_REFS = collectMdxPaths().flatMap(extractSnaps);
const REFERENCED_IMAGES = new Set(SNAP_REFS.map((snap) => path.basename(snap.src)));
const DISK_IMAGES = readdirSync(ACADEMY_IMG_DIR).filter((name) => /\.(png|webp)$/.test(name));

describe('integridade de <Snap /> e imagens da Academy', () => {
  it('possui ao menos 19 referências <Snap /> nos artigos MDX', () => {
    expect(SNAP_REFS.length).toBeGreaterThanOrEqual(19);
  });

  it.each(SNAP_REFS)('$file → $src é válido, sem pending e aponta para arquivo não vazio', (snap) => {
    expect(snap.hasPending).toBe(false);
    expect(snap.src.startsWith('/images/academy/')).toBe(true);
    expect(snap.alt.trim().length).toBeGreaterThan(5);
    const full = path.join(PUBLIC_DIR, snap.src.replace(/^\//, ''));
    expect(existsSync(full)).toBe(true);
    expect(statSync(full).size).toBeGreaterThan(0);
  });

  it('não deixa imagens PNG/WebP órfãs em public/images/academy/', () => {
    const orphans = DISK_IMAGES.filter((name) => !REFERENCED_IMAGES.has(name));
    expect(orphans).toEqual([]);
  });

  it.each(HELP_REFERENCIA_META)('referência $slug possui MDX e rota Next.js', ({ slug }) => {
    expect(existsSync(path.join(CONTENT_DIR, 'referencia', `${slug}.mdx`))).toBe(true);
    expect(existsSync(path.join(ROOT, 'src', 'app', 'help', slug, 'page.tsx'))).toBe(true);
  });
});
