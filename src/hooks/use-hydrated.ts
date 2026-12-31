'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Retorna `false` durante o SSR e `true` após a hidratação no cliente.
 * Evita submissão HTML nativa antes de handlers React (`onSubmit`) estarem anexados.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
