'use client';

import React, { useEffect, useRef } from 'react';
import { getTabButtonClasses, TABLIST_VARIANT_CLASSES, type TabVariant } from './tabs.styles';

export type { TabVariant } from './tabs.styles';

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  badge?: number;
  icon?: React.ReactNode;
  dataTour?: string;
}

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  activeKey: T;
  onChange: (key: T) => void;
  ariaLabel: string;
  variant?: TabVariant;
  dataTour?: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeKey,
  onChange,
  ariaLabel,
  variant = 'underline',
  dataTour,
  className = '',
}: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const activeIdx = items.findIndex((item) => item.key === activeKey);
    if (activeIdx >= 0) {
      refs.current[activeIdx]?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeKey, items]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + delta + items.length) % items.length;
    onChange(items[nextIdx].key);
    refs.current[nextIdx]?.focus();
  };

  return (
    <div className="relative">
      <div
        role="tablist"
        aria-label={ariaLabel}
        data-tour={dataTour}
        className={`${TABLIST_VARIANT_CLASSES[variant]} ${className}`}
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
              className={getTabButtonClasses(variant, isActive)}
            >
              {item.icon}
              <span>{item.label}</span>
              {hasBadge && (
                <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/20 text-xs font-bold tabular-nums">
                  {item.badge}
                </span>
              )}
              {variant === 'vertical-lg' && isActive && (
                <span aria-hidden="true" className="hidden lg:inline-block h-1.5 w-1.5 rounded-full bg-telemetry-volt" />
              )}
            </button>
          );
        })}
      </div>
      {variant === 'underline' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-telemetry-base to-transparent sm:hidden"
        />
      )}
    </div>
  );
}
