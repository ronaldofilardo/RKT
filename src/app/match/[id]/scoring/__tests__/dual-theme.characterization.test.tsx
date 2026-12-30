/**
 * @jest-environment jsdom
 *
 * Characterization tests — Dual Theme (Light & Dark)
 *
 * Objetivo: capturar e assegurar o comportamento do design system de telemetria
 * quando o tema do dispositivo e claro (prefers-color-scheme: light) e quando e escuro
 * (prefers-color-scheme: dark).
 *
 * NUNCA altere estes testes sem revisar a especificacao do design system.
 */
import fs from 'fs';
import path from 'path';

describe('Dual Theme Design System (Light & Dark)', () => {
  const globalsCssPath = path.resolve(process.cwd(), 'src/app/globals.css');
  const tailwindConfigPath = path.resolve(process.cwd(), 'tailwind.config.ts');
  const layoutPath = path.resolve(process.cwd(), 'src/app/layout.tsx');

  let globalsCss: string;
  let tailwindConfig: string;
  let layoutTsx: string;

  beforeAll(() => {
    // Pós-split (d1806c9): tokens/bordas vivem nos módulos importados pelo globals.css
    const cssModules = [
      'src/app/css/tokens/dark-theme.css',
      'src/app/css/tokens/light-theme-media.css',
      'src/app/css/tokens/light-theme-class.css',
      'src/app/css/utilities/borders.css',
    ];
    globalsCss = [
      fs.readFileSync(globalsCssPath, 'utf-8'),
      ...cssModules.map((rel) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8')),
    ].join('\n');
    tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf-8');
    layoutTsx = fs.readFileSync(layoutPath, 'utf-8');
  });

  describe('Tailwind Configuration', () => {
    it('configura tokens de telemetria baseados em variaveis CSS dinamicas com suporte a alfa', () => {
      expect(tailwindConfig).toContain("base: 'rgb(var(--telemetry-base) / <alpha-value>)'");
      expect(tailwindConfig).toContain("card: 'rgb(var(--telemetry-card) / <alpha-value>)'");
      expect(tailwindConfig).toContain("elevated: 'rgb(var(--telemetry-elevated) / <alpha-value>)'");
      expect(tailwindConfig).toContain("volt: 'rgb(var(--telemetry-volt) / <alpha-value>)'");
      expect(tailwindConfig).toContain("primary: 'rgb(var(--telemetry-text-primary) / <alpha-value>)'");
      expect(tailwindConfig).toContain("muted: 'rgb(var(--telemetry-text-muted) / <alpha-value>)'");
    });
  });

  describe('Root Layout Configuration', () => {
    it('suporta colorScheme light dark nos metadados de viewport', () => {
      expect(layoutTsx).toContain("colorScheme: 'light dark'");
    });

    it('define themeColor responsivo para prefers-color-scheme light e dark', () => {
      expect(layoutTsx).toContain("(prefers-color-scheme: dark)");
      expect(layoutTsx).toContain("(prefers-color-scheme: light)");
    });

    it('nao trava classe dark estatica na tag html', () => {
      expect(layoutTsx).not.toMatch(/className=\{`dark\s/);
    });
  });

  describe('globals.css Dual Theme Tokens', () => {
    it('define tokens padrao para telemetria broadcast escura em :root', () => {
      expect(globalsCss).toMatch(/--telemetry-base:\s*10\s+15\s+29/);
      expect(globalsCss).toMatch(/--telemetry-card:\s*17\s+24\s+39/);
      expect(globalsCss).toMatch(/--telemetry-text-primary:\s*248\s+250\s+252/);
      expect(globalsCss).toMatch(/--telemetry-volt:\s*204\s+255\s+0/);
    });

    it('define tokens para tema claro sob @media (prefers-color-scheme: light)', () => {
      expect(globalsCss).toContain('@media (prefers-color-scheme: light)');
      expect(globalsCss).toMatch(/--telemetry-base:\s*242\s+239\s+233/);
      expect(globalsCss).toMatch(/--telemetry-card:\s*255\s+255\s+255/);
      expect(globalsCss).toMatch(/--telemetry-text-primary:\s*15\s+23\s+42/);
      expect(globalsCss).toMatch(/--telemetry-text-muted:\s*51\s+65\s+85/);
      expect(globalsCss).toMatch(/--telemetry-volt:\s*15\s+80\s+3/);
    });

    it('suporta forçamento explícito via classe .dark e .light', () => {
      expect(globalsCss).toContain('.dark');
      expect(globalsCss).toContain('.light');
    });

    it('adapta bordas e translucidezes (border-white/*, bg-white/*) quando em tema claro preservando em .dark', () => {
      expect(globalsCss).toContain('@media (prefers-color-scheme: light)');
      expect(globalsCss).toContain('.border-white\\/10');
      expect(globalsCss).toContain('.dark .border-white\\/10');
      expect(globalsCss).toContain('.bg-white\\/5');
      expect(globalsCss).toContain('.hover\\:bg-white\\/5');
    });
  });

  describe('Scoring Dual Theme Support', () => {
    it('suporta modo claro na pagina de scoring sem travar classe dark estatica', () => {
      const dir = path.resolve(process.cwd(), 'src/app/match/[id]/scoring');
      const scoringPage = ['page.tsx', 'scoring-page-layout.tsx']
        .map((file) => fs.readFileSync(path.join(dir, file), 'utf-8'))
        .join('\n');
      expect(scoringPage).toContain('className="fixed inset-0 h-[100dvh] overflow-hidden bg-telemetry-base flex flex-col"');
      expect(scoringPage).not.toContain('className="dark min-h-screen');
    });

    it('inclui o botao unico de tema (ThemeToggleButton) no rodape ActionFooter para alternar tema diretamente no scoring', () => {
      const controls = [
        'src/components/scoring/action-bar-secondary-controls.tsx',
        'src/components/scoring/action-bar-more-menu.tsx',
        'src/components/scoring/action-bar-more-items.tsx',
      ].map((file) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf-8')).join('\n');
      expect(controls).toContain('<ThemeToggleButton');
      const matchHeader = fs.readFileSync(path.resolve(process.cwd(), 'src/components/scoring/MatchHeader.tsx'), 'utf-8');
      expect(matchHeader).not.toContain('<ThemeToggle');
    });
  });
});
