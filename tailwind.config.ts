import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '!./src/app/api/**',
    '!./src/**/__tests__/**',
    '!./src/**/*.test.*',
    '!./src/**/*.spec.*',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    /**
     * DESIGN TOKENS — rkt Design System
     * 
     * Baseado em Airtable Design System + adaptações para tênis
     * Documentação: /docs/design-system.md
     * 
     * Owner: @frontend
     * Status: Oficial (Onda 1 — Guardrails)
     */
    extend: {
      /**
       * CORE COLORS
       * Uso: bg-accent, text-fg, border-soft, etc.
       */
      colors: {
        /**
         * Telemetry Design System (Broadcast-grade) — Dual Theme (Light & Dark)
         */
        telemetry: {
          base: 'rgb(var(--telemetry-base) / <alpha-value>)',
          card: 'rgb(var(--telemetry-card) / <alpha-value>)',
          surface: 'rgb(var(--telemetry-card) / <alpha-value>)',
          elevated: 'rgb(var(--telemetry-elevated) / <alpha-value>)',
          active: 'rgb(var(--telemetry-active) / <alpha-value>)',
          border: 'rgb(var(--telemetry-border) / <alpha-value>)',
          volt: 'rgb(var(--telemetry-volt) / <alpha-value>)',
          blue: {
            DEFAULT: 'rgb(var(--telemetry-blue) / <alpha-value>)',
            light: 'rgb(var(--telemetry-blue-light) / <alpha-value>)',
          },
          orange: {
            DEFAULT: 'rgb(var(--telemetry-orange) / <alpha-value>)',
            light: 'rgb(var(--telemetry-orange-light) / <alpha-value>)',
          },
          error: 'rgb(var(--telemetry-error) / <alpha-value>)',
          alert: {
            DEFAULT: 'rgb(var(--telemetry-alert) / <alpha-value>)',
            light: 'rgb(var(--telemetry-alert-light) / <alpha-value>)',
          },
          purple: 'rgb(var(--telemetry-purple) / <alpha-value>)',
          text: {
            primary: 'rgb(var(--telemetry-text-primary) / <alpha-value>)',
            secondary: 'rgb(var(--telemetry-text-muted) / <alpha-value>)',
            muted: 'rgb(var(--telemetry-text-muted) / <alpha-value>)',
          },
          /**
           * SCORE DIGITS (WCAG AAA 7:1) — Pilar 2 do plano outdoor.
           * Tokens em globals.css (--telemetry-score-*).
           * Guard: src/__tests__/tailwind-utilities.guard.test.ts
           */
          score: {
            main: 'rgb(var(--telemetry-score-main) / <alpha-value>)',
            secondary: 'rgb(var(--telemetry-score-secondary) / <alpha-value>)',
            accent: 'rgb(var(--telemetry-score-accent) / <alpha-value>)',
            winner: 'rgb(var(--telemetry-score-winner-bg) / <alpha-value>)',
          },
          court: {
            clay: 'rgb(var(--telemetry-court-clay) / <alpha-value>)',
            grass: 'rgb(var(--telemetry-court-grass) / <alpha-value>)',
            hard: 'rgb(var(--telemetry-court-hard) / <alpha-value>)',
          },
        },
      },
      /**
       * TYPOGRAPHY
       * Uso: font-display, font-body, text-airtable-base, etc.
       */
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'Geist', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'sans-serif'],
        display: ['var(--font-geist-sans)', 'Geist', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ['var(--font-geist-sans)', 'Geist', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'GeistMono', 'ui-monospace', 'SF Mono', 'Cascadia Code', 'Segoe UI Mono', 'Roboto Mono', 'monospace'],
        geist: ['var(--font-geist-sans)', 'var(--font-geist)', 'Geist', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        'space-grotesk': ['var(--font-geist-sans)', 'Geist', 'Segoe UI', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'sans-serif'],
      },
      /**
       * SPACING
       * Uso: section-y-desktop, etc.
       * Base: 4px (1rem = 16px)
       */
      spacing: {
        'section-y-desktop': '96px',  // Espaçamento vertical de seção (desktop)
        'section-y-tablet': '64px',   // Espaçamento vertical de seção (tablet)
        'section-y-phone': '48px',    // Espaçamento vertical de seção (mobile)
      },
      /**
       * BORDER RADIUS
       * Uso: radius-sm, radius-md, radius-pill
       */
      borderRadius: {
        'radius-sm': '12px',
        'radius-md': '16px',
        'radius-lg': '24px',
        'radius-pill': '9999px',
      },
      /**
       * BOX SHADOW (Elevation)
       * Uso: elev-flat, elev-ring, elev-raised, focus-ring
       */
      boxShadow: {
        'elev-flat': 'none',
        'elev-ring': '0 0 0 1px #e0e2e6',
        'elev-raised': '0 0 1px rgba(0, 0, 0, 0.32), 0 2px 4px rgba(0, 0, 0, 0.08), 0 8px 16px rgba(0, 0, 0, 0.08)',
        'focus-ring': '0 0 0 3px rgba(27, 97, 201, 0.3)',
        'telemetry-volt': 'var(--telemetry-glow-volt)',
        'telemetry-blue': 'var(--telemetry-glow-blue)',
      },
      /**
       * TRANSITIONS (Motion)
       * Uso: duration-motion-fast, ease-standard
       */
      transitionDuration: {
        'motion-fast': '150ms',
        'motion-base': '200ms',
      },
      transitionTimingFunction: {
        'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
      },
      /**
       * CONTAINER
       * Uso: max-w-container
       */
      maxWidth: {
        'container': '1200px',
      },
      /**
       * BREAKPOINTS (Responsive)
       * Uso: sm:, md:, lg:, xl:, 2xl:
       */
      screens: {
        'sm': '640px',   // Mobile landscape
        'md': '768px',   // Tablet
        'lg': '1024px',  // Desktop
        'xl': '1280px',  // Desktop wide
        '2xl': '1536px', // Desktop extra wide
      },
    },
  },
  /**
   * PLUGINS
   * Adicionar plugins do Tailwind aqui
   */
  plugins: [],
};

export default config;
