'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Fuse from 'fuse.js';
import searchIndex from '@content/help/search-index.json';
import { buildSearchSnippet } from './help-search-snippet.logic';

/** URL do índice é sempre interna da Central (gerada pelo script help:index). */
interface HelpSearchHit {
  url: `/help/${string}`;
  title: string;
  perfil: string;
  text: string;
}

const articles = searchIndex.articles as unknown as HelpSearchHit[];

const fuse = new Fuse(articles, {
  keys: ['title', 'text'],
  threshold: 0.3,
  ignoreLocation: true,
  minMatchCharLength: 2,
  includeMatches: true,
});

const PERFIL_LABEL: Record<string, string> = {
  atleta: 'Atleta',
  treinador: 'Treinador',
  gestor: 'Gestor',
  responsavel: 'Responsável',
  anotador: 'Anotador',
  referencia: 'Referência',
};

export function HelpSearch() {
  const [query, setQuery] = useState('');
  const term = query.trim();
  const results = useMemo(() => {
    if (term.length < 2) return [];
    return fuse.search(term).slice(0, 8).map((result) => {
      const hit = result.item;
      const textMatch = result.matches?.find((entry) => entry.key === 'text');
      const snippet = buildSearchSnippet(hit.text, term, textMatch?.indices, hit.title);
      return { hit, snippet };
    });
  }, [term]);

  return (
    <div className="mb-8">
      <label htmlFor="help-search" className="sr-only">
        Buscar na Central de Ajuda
      </label>
      <input
        id="help-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar na Academy (ex.: tiebreak, convite)"
        className="w-full rounded-lg border border-telemetry-border/20 bg-telemetry-elevated px-4 py-2 text-sm text-telemetry-text-primary placeholder:text-telemetry-text-muted focus:border-telemetry-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/40"
      />
      {term.length >= 2 && (
        <ul aria-live="polite" className="mt-3 space-y-2">
          {results.length === 0 && (
            <li className="text-sm text-telemetry-text-muted">
              {`Nenhum artigo encontrado para “${term}”.`}
            </li>
          )}
          {results.map(({ hit, snippet }) => (
            <li key={hit.url}>
              <Link
                href={hit.url}
                className="block rounded-lg border border-telemetry-border/20 p-3 hover:border-telemetry-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
              >
                <span className="font-semibold text-sm">{hit.title}</span>
                <span className="ml-2 text-xs text-telemetry-text-muted">
                  {PERFIL_LABEL[hit.perfil] ?? hit.perfil}
                </span>
                {snippet && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-telemetry-text-muted">
                    {snippet.before}
                    {snippet.match && (
                      <mark className="rounded bg-telemetry-blue/20 px-0.5 font-medium text-telemetry-text-primary">
                        {snippet.match}
                      </mark>
                    )}
                    {snippet.after}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
