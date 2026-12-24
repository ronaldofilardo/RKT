'use client';

import { useEffect, useState } from 'react';

export function useTournamentSuggestions(tournamentName: string) {
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (!tournamentName.trim()) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/matches/tournament-suggestions?tournamentName=${encodeURIComponent(tournamentName)}`,
          { signal: controller.signal },
        );
        if (response.ok && !controller.signal.aborted) {
          const data = await response.json();
          setSuggestions(data.tournaments ?? []);
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (!controller.signal.aborted) setSuggestions([]);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [tournamentName]);

  return suggestions;
}
