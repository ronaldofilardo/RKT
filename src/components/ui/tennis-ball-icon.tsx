import React from 'react';

export function TennisBallIcon({ className = 'w-4 h-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6a9 9 0 0 1 0 12.8" />
      <path d="M18.4 5.6a9 9 0 0 0 0 12.8" />
    </svg>
  );
}

export function ServerBallIndicator({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <span
      title="Sacador"
      aria-label="Sacador"
      role="img"
      className="inline-flex items-center justify-center text-telemetry-volt select-none"
    >
      <TennisBallIcon className={className} />
    </span>
  );
}
