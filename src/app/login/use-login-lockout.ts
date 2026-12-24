'use client';

import { useCallback, useEffect, useState } from 'react';

/** Formata segundos restantes como `MM:SS`. */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useLoginLockout() {
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const isLockedOut = lockoutSeconds > 0;

  useEffect(() => {
    if (!isLockedOut) return;
    const id = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isLockedOut]);

  const startLockout = useCallback((seconds: number) => {
    setLockoutSeconds(Math.max(1, Math.ceil(seconds)));
  }, []);

  return {
    lockoutSeconds,
    isLockedOut,
    countdown: formatCountdown(lockoutSeconds),
    startLockout,
  };
}
