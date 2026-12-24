/** Segmentos de trecho exibidos abaixo do título na busca da Central de Ajuda. */
export interface HelpSearchSnippet {
  before: string;
  match: string;
  after: string;
}

type MatchRange = readonly [number, number];

const BEFORE_WINDOW = 55;
const AFTER_WINDOW = 85;
const SNIPPET_LENGTH = 140;
const SNAP_RADIUS = 20;

const stripDiacritics = (value: string): string =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function normalizeWithIndexMap(source: string) {
  let normalized = '';
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const char of source) {
    const clean = stripDiacritics(char);
    const nextOffset = offset + char.length;
    for (let idx = 0; idx < clean.length; idx += 1) {
      normalized += clean[idx];
      starts.push(offset);
      ends.push(nextOffset);
    }
    offset = nextOffset;
  }
  return { normalized, starts, ends };
}

function resolveBodyOffset(text: string, title?: string): number {
  const cleanTitle = title?.trim();
  if (!cleanTitle || !text.startsWith(cleanTitle)) return 0;
  return text.slice(cleanTitle.length).search(/\S/) + cleanTitle.length;
}

function findNormalizedRange(text: string, query: string, bodyOffset: number): MatchRange | null {
  const normalizedQuery = stripDiacritics(query.trim());
  if (normalizedQuery.length === 0) return null;
  const { normalized, starts, ends } = normalizeWithIndexMap(text);
  const startFrom = bodyOffset > 0 ? starts.findIndex((pos) => pos >= bodyOffset) : 0;
  const bodyHit = startFrom >= 0 ? normalized.indexOf(normalizedQuery, startFrom) : -1;
  const hitIndex = bodyHit >= 0 ? bodyHit : normalized.indexOf(normalizedQuery);
  if (hitIndex < 0) return null;
  return [starts[hitIndex], ends[hitIndex + normalizedQuery.length - 1]];
}

function pickLongestFuzzyRange(matchIndices?: readonly MatchRange[]): MatchRange | null {
  if (!matchIndices || matchIndices.length === 0) return null;
  const best = matchIndices.reduce((acc, pair) =>
    pair[1] - pair[0] > acc[1] - acc[0] ? pair : acc,
  );
  return [best[0], best[1] + 1];
}

function snapWindowStart(text: string, rawStart: number): number {
  if (rawStart <= 0) return 0;
  const localSpace = text.slice(rawStart, rawStart + SNAP_RADIUS).indexOf(' ');
  return localSpace >= 0 ? rawStart + localSpace + 1 : rawStart;
}

function snapWindowEnd(text: string, rawEnd: number): number {
  if (rawEnd >= text.length) return text.length;
  const searchFrom = Math.max(0, rawEnd - SNAP_RADIUS);
  const localSpace = text.slice(searchFrom, rawEnd).lastIndexOf(' ');
  return localSpace >= 0 ? searchFrom + localSpace : rawEnd;
}

function buildLeadingExcerpt(text: string, bodyOffset: number): HelpSearchSnippet {
  const body = text.slice(Math.max(0, bodyOffset)).trim();
  if (body.length <= SNIPPET_LENGTH) return { before: body, match: '', after: '' };
  return { before: `${body.slice(0, snapWindowEnd(body, SNIPPET_LENGTH)).trimEnd()}…`, match: '', after: '' };
}

/** Extrai trecho curto ao redor do termo buscado sem usar HTML bruto. */
export function buildSearchSnippet(
  text: string,
  query: string,
  matchIndices?: readonly MatchRange[],
  title?: string,
): HelpSearchSnippet | null {
  if (text.trim().length === 0) return null;
  const bodyOffset = resolveBodyOffset(text, title);
  const range = findNormalizedRange(text, query, bodyOffset) ?? pickLongestFuzzyRange(matchIndices);
  if (!range) return buildLeadingExcerpt(text, bodyOffset);
  const [matchStart, matchEnd] = range;
  const start = snapWindowStart(text, Math.max(0, matchStart - BEFORE_WINDOW));
  const end = snapWindowEnd(text, Math.min(text.length, matchEnd + AFTER_WINDOW));
  return {
    before: `${start > 0 ? '…' : ''}${text.slice(start, matchStart)}`,
    match: text.slice(matchStart, matchEnd),
    after: `${text.slice(matchEnd, end)}${end < text.length ? '…' : ''}`,
  };
}
