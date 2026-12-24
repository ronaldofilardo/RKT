'use client';

import { useEffect, useState } from 'react';

const LEGEND_TOOLTIPS_KEY = 'rkt:spectator:legendTooltips';

/** Preferência do espectador para exibir dicas (balões) ao passar o mouse nas siglas. */
export function useSpectatorLegendPreference() {
  const [showLegendTooltips, setShowLegendTooltips] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LEGEND_TOOLTIPS_KEY);
      if (saved === '0') setShowLegendTooltips(false);
    } catch { /* ignore storage errors */ }
  }, []);

  const toggleLegendTooltips = () => {
    setShowLegendTooltips((prev) => {
      const next = !prev;
      try { window.localStorage.setItem(LEGEND_TOOLTIPS_KEY, next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  };

  return { showLegendTooltips, toggleLegendTooltips };
}
