'use client';

import { useEffect, useState } from 'react';
import { fetchAuthMe } from '@/lib/auth-me-client';

/** Verifica se o usuário está na área ATLETA e possui vínculo ativo a clube (sem permissão de criar partida). */
export function useClubAthleteMatchBlock(): boolean {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAuthMe()
      .then((me) => {
        if (!active || !me) return;
        const isClubAthlete = Boolean(me.athlete?.ctIds?.length);
        setBlocked(me.activeArea === 'ATLETA' && isClubAthlete);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return blocked;
}
