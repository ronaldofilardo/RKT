import fs from 'node:fs';
import path from 'node:path';

const FORM_OPEN_TAG_REGEX = /<form\b(?:=>|[^>])*>/gi;
const METHOD_POST_REGEX = /\bmethod\s*=\s*["']post["']/i;

describe('Segurança CWE-598: guarda estática de <form method="post">', () => {
  it('garante que todo <form> em src/**/*.tsx declara method="post"', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const entries = fs.readdirSync(srcDir, { recursive: true, withFileTypes: true });
    const tsxFiles = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith('.tsx') && !entry.name.includes('.test.'))
      .map((entry) => path.join(entry.parentPath, entry.name));

    const violations = tsxFiles.flatMap((filePath) => {
      const content = fs.readFileSync(filePath, 'utf8');
      const tags = content.match(FORM_OPEN_TAG_REGEX) ?? [];
      return tags
        .filter((tag) => !METHOD_POST_REGEX.test(tag))
        .map((tag) => `${path.relative(process.cwd(), filePath)}: ${tag.replace(/\s+/g, ' ').slice(0, 80)}`);
    });

    expect(violations).toEqual([]);
  });
});
