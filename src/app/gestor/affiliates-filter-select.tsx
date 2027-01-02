'use client';

import React from 'react';

interface FilterSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  idPrefix?: string;
  children: React.ReactNode;
}

export function FilterSelect({ label, idPrefix = 'affiliates-filter', children, ...rest }: FilterSelectProps) {
  const slug = label.toLowerCase().replace(/\W+/g, '-');
  return (
    <label className="flex items-center gap-1.5 text-xs text-telemetry-text-muted">
      <span>{label}:</span>
      <select
        id={`${idPrefix}-${slug}`}
        name={slug}
        className="px-2.5 py-1.5 rounded-lg border border-telemetry-border/20 bg-telemetry-elevated text-telemetry-text-primary text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
        {...rest}
      >
        {children}
      </select>
    </label>
  );
}
