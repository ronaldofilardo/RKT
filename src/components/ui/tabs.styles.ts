export type TabVariant = 'underline' | 'segmented' | 'vertical-lg';

export const TABLIST_VARIANT_CLASSES: Record<TabVariant, string> = {
  underline: 'flex gap-2 border-b border-telemetry-border/20 pb-2 pr-6 sm:pr-0 overflow-x-auto snap-x snap-mandatory scroll-px-2',
  segmented: 'flex rounded-xl bg-telemetry-elevated/40 border border-telemetry-border/10 p-0.5',
  'vertical-lg': 'flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0',
};

export function getTabButtonClasses(variant: TabVariant, isActive: boolean): string {
  const focus = 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors whitespace-nowrap flex items-center gap-2';

  if (variant === 'segmented') {
    const state = isActive
      ? 'bg-telemetry-volt text-telemetry-base shadow-sm font-bold'
      : 'text-telemetry-text-muted hover:text-telemetry-text-primary font-semibold';
    return `${focus} flex-1 justify-center py-2 px-3 rounded-lg text-sm ${state}`;
  }

  if (variant === 'vertical-lg') {
    const state = isActive
      ? 'bg-telemetry-active border-2 border-telemetry-volt text-telemetry-text-primary shadow-telemetry-volt font-bold'
      : 'bg-telemetry-card border border-telemetry-border/15 text-telemetry-text-muted hover:bg-telemetry-active font-bold';
    return `${focus} justify-between px-3 py-2 rounded-lg text-xs lg:w-full ${state}`;
  }

  const state = isActive
    ? 'border-telemetry-blue-light text-telemetry-text-primary font-semibold'
    : 'border-transparent text-telemetry-text-muted hover:text-telemetry-text-primary font-medium';
  return `${focus} snap-start shrink-0 min-h-[44px] sm:min-h-[36px] px-3 py-2 text-xs sm:text-sm border-b-2 rounded-t-md ${state}`;
}
