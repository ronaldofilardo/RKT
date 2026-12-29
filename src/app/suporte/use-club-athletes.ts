'use client';

import { useEffect, useState } from 'react';
import { fetchClubAthleteNames, type ClubAthleteNameItem } from './clubes.api';

export type ClubAthletesState =
  | { status: 'idle'; items: ClubAthleteNameItem[] }
  | { status: 'loading'; items: ClubAthleteNameItem[] }
  | { status: 'error'; items: ClubAthleteNameItem[]; message: string }
  | { status: 'success'; items: ClubAthleteNameItem[] };

export function useClubAthletes(ctId: string | null): ClubAthletesState {
  const [state, setState] = useState<ClubAthletesState>({ status: 'idle', items: [] });

  useEffect(() => {
    if (!ctId) {
      setState({ status: 'idle', items: [] });
      return;
    }
    let active = true;
    setState({ status: 'loading', items: [] });
    fetchClubAthleteNames(ctId)
      .then((items) => {
        if (active) setState({ status: 'success', items });
      })
      .catch((err) => {
        if (active) {
          setState({
            status: 'error',
            items: [],
            message: err instanceof Error ? err.message : 'Erro ao carregar atletas',
          });
        }
      });
    return () => { active = false; };
  }, [ctId]);

  return state;
}
