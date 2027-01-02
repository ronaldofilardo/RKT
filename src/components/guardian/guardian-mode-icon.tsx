'use client';

import type { GuardianAccessMode } from './guardian-mode-cards';

export function GuardianModeIcon({ mode }: { mode: GuardianAccessMode }) {
  if (mode === 'BASIC') {
    return (
      <svg className="w-4 h-4 shrink-0 text-telemetry-blue-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (mode === 'RESPONSAVEL_PRO') {
    return (
      <svg className="w-4 h-4 shrink-0 text-telemetry-volt" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8" />
        <path d="M3.6 15h16.8" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0 text-telemetry-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
