'use client';

import { useEffect, useRef } from 'react';
import type { Action, PointDetailsForm } from './point-details.types';
import type { RallySubtipo2 } from '@/core/scoring/types';

/**
 * Aplica `initialSubtipo2` (vindo do modal de Quique) automaticamente assim que
 * um golpe é escolhido, sobrevivendo ao reset de `subtipo2` em `SET_GOLPE` / `SET_SUBTIPO1`.
 * Para de reaplicar se o usuário já alterou `subtipo2` manualmente após a pré-seleção.
 */
export function usePointDetailsSubtipo2Default(
  initialSubtipo2: RallySubtipo2 | undefined,
  form: PointDetailsForm,
  dispatch: React.Dispatch<Action>,
) {
  const userOverrodeRef = useRef(false);
  const lastDispatchedRef = useRef<RallySubtipo2 | null>(null);

  useEffect(() => {
    if (!initialSubtipo2) return;
    if (form.subtipo2 && form.subtipo2 !== lastDispatchedRef.current) {
      userOverrodeRef.current = true;
      return;
    }
    if (userOverrodeRef.current || !form.golpe || form.subtipo2 !== null) return;
    lastDispatchedRef.current = initialSubtipo2;
    dispatch({ type: 'SET_SUBTIPO2', value: initialSubtipo2 });
  }, [initialSubtipo2, form.golpe, form.subtipo2, dispatch]);
}
