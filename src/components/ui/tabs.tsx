'use client';

import React, { useRef } from 'react';

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  badge?: number;
  dataTour?: string;
}

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  activeKey: T;
  onChange: (key: T) => void;
  ariaLabel: string;
  dataTour?: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeKey,
  onChange,
  ariaLabel,
  dataTour,
  className = '',
}: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + delta + items.length) % items.length;
    onChange(items[nextIdx].key);
    refs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-tour={dataTour}
      className={`flex gap-2 border-b border-telemetry-border/20 pb-2 overflow-x-auto ${className}`}
    >
      {items.map((item, idx) => {
        const isActive = item.key === activeKey;
        const hasBadge = typeof item.badge === 'number' && item.badge > 0;
        return (
          <button
            key={item.key}
            ref={(el) => { refs.current[idx] = el; }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            data-tour={item.dataTour}
            onClick={() => onChange(item.key)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`px-3 py-2 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue rounded-t-md ${
              isActive
                ? 'border-telemetry-blue-light text-telemetry-text-primary font-semibold'
                : 'border-transparent text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            <span>{item.label}</span>
            {hasBadge && (
              <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-4 px-1.5 rounded-full bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/20 text-[10px] font-bold tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
