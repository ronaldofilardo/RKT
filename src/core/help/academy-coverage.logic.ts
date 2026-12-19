import type { HelpArticleMeta } from '@content/help/types';
import { buildMenu } from '@/core/access/menu';
import type { MenuContext } from '@/core/access/menu-types';

/** Item de menu esperado na documentação do Academy, derivado de `buildMenu`. */
export interface ExpectedMenuEntry {
  key: string;
  soon: boolean;
}

/** Resultado da auditoria entre itens de menu e artigos documentados. */
export interface CoverageGaps {
  missingKeys: string[];
  orphanKeys: string[];
  soonMismatch: string[];
}

/**
 * Extrai as chaves de menu únicas (ignorando `rodape`) a partir de uma matriz
 * de `MenuContext`, detectando "Em breve" pelo campo `item.disabled === true`.
 */
export function extractMenuCoverage(contexts: readonly MenuContext[]): ExpectedMenuEntry[] {
  const byKey = new Map<string, boolean>();
  for (const ctx of contexts) {
    const sections = buildMenu(ctx).filter((section) => section.key !== 'rodape');
    for (const section of sections) {
      for (const item of section.items) {
        const soon = item.disabled === true;
        byKey.set(item.key, (byKey.get(item.key) ?? false) || soon);
      }
    }
  }
  return Array.from(byKey.entries()).map(([key, soon]) => ({ key, soon }));
}

/** Compara os itens esperados de `buildMenu` com os metadados documentados. */
export function findCoverageGaps(
  expected: readonly ExpectedMenuEntry[],
  documented: readonly HelpArticleMeta[],
): CoverageGaps {
  const expectedMap = new Map(expected.map((entry) => [entry.key, entry.soon]));
  const docMap = new Map(
    documented
      .filter((article): article is HelpArticleMeta & { menuKey: string } => Boolean(article.menuKey))
      .map((article) => [article.menuKey, article.soon === true]),
  );

  const missingKeys = expected
    .filter((entry) => !docMap.has(entry.key))
    .map((entry) => entry.key);
  const orphanKeys = Array.from(docMap.keys()).filter((key) => !expectedMap.has(key));
  const soonMismatch = expected
    .filter((entry) => docMap.has(entry.key) && docMap.get(entry.key) !== entry.soon)
    .map((entry) => entry.key);

  return { missingKeys, orphanKeys, soonMismatch };
}
