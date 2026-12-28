'use client';

import { useTheme } from '@/contexts/ThemeContext';

interface ThemeToggleProps {
  fullWidth?: boolean;
  className?: string;
}

function SunIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  );
}

/** Botão único que alterna entre tema claro e escuro (ícone de sol/lua). */
export function ThemeToggle({ fullWidth = false, className = '' }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const currentTheme = theme === 'system' ? resolvedTheme : theme;
  const isDark = currentTheme === 'dark';
  const label = isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro';
  const sizeClass = fullWidth ? 'w-full px-3 py-1.5 text-xs font-medium' : 'h-8 w-8 p-1.5 shrink-0';

  return (
    <button
      type="button"
      data-testid="theme-toggle-button"
      data-compact={fullWidth ? undefined : 'true'}
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-telemetry-elevated border border-telemetry-border/30 text-telemetry-text-primary hover:bg-telemetry-active/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-volt transition-colors cursor-pointer ${sizeClass} ${className}`}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
      {fullWidth && <span>{isDark ? 'Tema claro' : 'Tema escuro'}</span>}
    </button>
  );
}
