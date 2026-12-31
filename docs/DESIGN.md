# DESIGN — RKT (RKT App)

> Design System extraído de `src/app/css/tokens/` (`dark-theme.css`, `light-theme-media.css`, `light-theme-class.css`), importados por `src/app/globals.css`, além de `src/app/design-system.css` e `tailwind.config.ts` (RE-DOC).
> **Este é um dos 6 arquivos-canônicos do sistema** (ver `AGENTS.md`): `PRD` · `ARCHITECTURE` · `RULES` · `DESIGN` · `TASKS` · `MEMORY`.
> **Data da análise:** 2026-12-30 · **Commit:** `7b1d4137` (inclui Ondas 1–11 de UI, Lei de Postel/feedback 0,1s, alinhamento Hallmark Floor na Academy e redesign do Painel do Responsável `/responsavel`)
> Identidade vigente: **Telemetry Design System (Broadcast-Grade)** com **Dual-Theme** (Light/Dark via `ThemeContext`).

---

## 1. Paleta de Cores — Telemetry (Dual Theme)

Tokens CSS modulares em `src/app/css/tokens/` (`dark-theme.css`, `light-theme-media.css`, `light-theme-class.css`), importados por `src/app/globals.css` e consumidos pelo Tailwind como `rgb(var(--telemetry-*) / <alpha-value>)`.

### 1.1 Tema Dark (`src/app/css/tokens/dark-theme.css` — padrão broadcast)

| Token | Valor RGB | Hex | Uso |
|---|---|---|---|
| `--telemetry-base` | `10 15 29` | **#0A0F1D** | Canvas / fundo principal |
| `--telemetry-card` | `17 24 39` | **#111827** | Superfície de card |
| `--telemetry-elevated` | `30 41 59` | **#1E293B** | Superfície elevada / popover |
| `--telemetry-active` | `15 23 42` | **#0F172A** | Estado ativo / hover / tab |
| `--telemetry-border` | `255 255 255` | **#FFFFFF** | Borda (usada com opacidade ~8–10%) |
| `--telemetry-text-primary` | `248 250 252` | **#F8FAFC** | Texto primário |
| `--telemetry-text-muted` | `148 163 184` | **#94A3B8** | Texto secundário/metadata |
| `--telemetry-volt` | `204 255 0` | **#CCFF00** | Neon volt broadcast (destaque) |
| `--telemetry-blue` | `37 99 235` | **#2563EB** | Azul primário |
| `--telemetry-blue-light` | `147 197 253` | **#93C5FD** | Azul claro para texto em alto contraste |
| `--telemetry-orange` | `234 88 12` | **#EA580C** | Laranja saibro |
| `--telemetry-orange-light` | `226 88 34` | **#E25822** | Laranja claro |
| `--telemetry-error` | `239 68 68` | **#EF4444** | Erro |
| `--telemetry-alert` | `245 158 11` | **#F59E0B** | Alerta |
| `--telemetry-alert-light` | `251 191 36` | **#FBBF24** | Alerta claro |
| `--telemetry-purple` | `192 132 252` | **#C084FC** | Roxo para badges de isenção / responsável |
| `--telemetry-score-winner-bg` | `25 55 95` | **#19375F** | Navy AAA para célula vencedora do placar |
| `--telemetry-court-clay` | `196 98 58` | **#C4623A** | Piso saibro (Pilar 3: Micro-Toques de Piso) |
| `--telemetry-court-grass` | `45 138 62` | **#2D8A3E** | Piso grama |
| `--telemetry-court-hard` | `30 77 123` | **#1E4D7B** | Piso quadra dura |

Tokens de badge/pill de piso no Dark (`--court-badge-bg-opacity: 0.20`): `--court-pill-clay-text: #D08161`, `--court-pill-grass-text: #62A76E`, `--court-pill-hard-text: #7894B0`.

### 1.2 Tema Light (`src/app/css/tokens/light-theme-class.css` e `light-theme-media.css`)

Paleta recalibrada em OKLCH (warm court ground):

| Token | Valor RGB | Hex | Uso |
|---|---|---|---|
| `--telemetry-base` | `242 239 233` | **#F2EFE9** | Warm court ground (fundo principal) |
| `--telemetry-card` | `255 255 255` | **#FFFFFF** | Card branco |
| `--telemetry-elevated` | `235 231 223` | **#EBE7DF** | Superfície elevada (células de placar / inputs) |
| `--telemetry-active` | `226 221 212` | **#E2DDD4** | Estado ativo / hover |
| `--telemetry-border` | `203 198 188` | **#CBC6BC** | Borda de card (com overrides escuros translúcidos em `borders.css`) |
| `--telemetry-text-primary` | `15 23 42` | **#0F172A** | Texto primário alto contraste |
| `--telemetry-text-muted` | `51 65 85` | **#334155** | Texto secundário (WCAG AAA sobre elevado) |
| `--telemetry-volt` | `15 80 3` | **#0F5003** | Verde escuro tênis (WCAG AAA sobre claro) |
| `--telemetry-blue` | `29 78 216` | **#1D4ED8** | Azul primário (AA+ com texto branco e sobre claro) |
| `--telemetry-blue-light` | `30 64 175` | **#1E40AF** | Azul alto contraste para textos/bordas/hover (AAA sobre claro) |
| `--telemetry-orange` | `154 52 18` | **#9A3412** | Laranja saibro escuro (AAA sobre claro) |
| `--telemetry-orange-light` | `124 45 18` | **#7C2D12** | Laranja profundo (AAA sobre claro) |
| `--telemetry-error` | `185 28 28` | **#B91C1C** | Erro alto contraste (AA+ sobre claro e `/20`) |
| `--telemetry-alert` | `146 64 14` | **#92400E** | Âmbar de alerta escuro (AAA sobre claro) |
| `--telemetry-alert-light` | `120 53 15` | **#78350F** | Âmbar profundo (AAA sobre claro) |
| `--telemetry-purple` | `126 34 206` | **#7E22CE** | Roxo para badges de isenção / responsável (AA+ sobre claro) |
| `--telemetry-court-clay` | `196 98 58` | **#C4623A** | Piso saibro |
| `--telemetry-court-grass` | `45 138 62` | **#2D8A3E** | Piso grama |
| `--telemetry-court-hard` | `30 77 123` | **#1E4D7B** | Piso quadra dura |

Tokens exclusivos/dedicados do tema Light (`light-theme-class.css` e `light-theme-media.css`) para placar WCAG AAA (`7:1`): `--telemetry-score-main: 15 23 42` (`#0F172A`), `--telemetry-score-secondary: 51 65 85` (`#334155`), `--telemetry-score-accent: 15 80 3` (`#0F5003`), `--telemetry-score-winner-bg: 147 197 253` (`#93C5FD`). Badge/pill de piso no Light (`--court-badge-bg-opacity: 0.12`): `--court-pill-clay-text: #701100`, `--court-pill-grass-text: #004C00`, `--court-pill-hard-text: #0A3C68`.

Ativação de tema: `darkMode: ['class', '[data-theme="dark"]']` (`tailwind.config.ts`) — alternância binária Light/Dark via `ThemeToggle` + `ThemeContext`.

---

## 2. Paleta Legada (`tailwind.config.ts` → `theme.extend`)

Mantida por compatibilidade (comentário do próprio arquivo: *"Migrar gradualmente para tokens acima"*):

| Grupo | Tokens | Hex |
|---|---|---|
| **Texto** | `fg` / `fg-2` / `fg-muted` | `#181d26` · `#333333` · `rgba(4,14,32,.69)` |
| **Fundo** | `bg` / `bg-2` / `bg-3` | `#ffffff` · `#f8f9fa` · `#f0f2f5` |
| **Borda** | `border` / `border-soft` | `#e0e2e6` · `#eef0f3` |
| **Acento** | `accent` / `-hover` / `-active` / `-light` | `#1b61c9` · `#254fad` · `#143d8d` · `#e8f0fe` |
| **Estado** | `success` (+light) · `warn` (+light) · `danger` (+light) | `#006400`/`#d4edda` · `#eab308`/`#fef3c7` · `#dc2626`/`#fee2e2` |
| **Tênis** | `court-hard` · `court-clay` · `court-grass` · `ball` · `net` | `#4a90d9` · `#c05621` · `#48bb78` · `#ccff00` · `#1a202c` |
| **Sky (legado)** | 50/100/500/600/700 | `#f0f9ff` `#e0f2fe` `#0ea5e9` `#0284c7` `#0369a1` |
| **Emerald (legado)** | 50/100/500/600/700 | `#ecfdf5` `#d1fae5` `#10b981` `#059669` `#047857` |

> ⚠️ As classes genéricas `sky-*`/`emerald-*` são **proibidas** em `/scoring`, `/dashboard`, `/match/new`, `/atletas` (guardrail — `RULES.md` §10).

---

## 3. Tipografia

### 3.1 Famílias

| Token | Stack (`tailwind.config.ts:173-179`) |
|---|---|
| `font-sans` / `font-display` / `font-body` / `font-geist` / `font-space-grotesk` | `var(--font-geist-sans)`, `Geist`, `Segoe UI`, `-apple-system`, `BlinkMacSystemFont`, `Roboto`, `sans-serif` |
| `font-mono` | `var(--font-geist-mono)`, `GeistMono`, `ui-monospace`, `SF Mono`, `Cascadia Code`, `Segoe UI Mono`, `Roboto Mono`, `monospace` |
| `--font-main` (`src/app/css/tokens/dark-theme.css:40`) | `Inter, system-ui, -apple-system, sans-serif` (token CSS legado) |

### 3.2 Escala de tamanhos (mobile-first)

| Token Tailwind | CSS var | Tamanho | Line-height | Letter-spacing |
|---|---|---|---|---|
| `text-airtable-xs` | `--text-xs` | 12px | 1.35 | 0.28px |
| `text-airtable-sm` | `--text-sm` | 14px | 1.35 | 0.28px |
| `text-airtable-base` | `--text-base` | 16px | 1.35 | 0.18px |
| `text-airtable-lg` | `--text-lg` | 20px | 1.35 | 0.10px |
| `text-airtable-xl` | `--text-xl` | 24px | 1.25 | 0.12px |
| `text-airtable-2xl` | `--text-2xl` | 32px | 1.25 | — |
| `text-airtable-3xl` | `--text-3xl` | 40px | 1.25 | — |
| `text-airtable-4xl` | `--text-4xl` | 48px | 1.15 | — |

Extras: `--leading-body: 1.35`, `--leading-tight: 1.2`, `--tracking-display: 0`.
Sobrescrita responsiva: `.text-4xl { font-size: 1.75rem; line-height: 2rem; }` escopada em `@media (max-width: 374px)` (`src/app/globals.css:29-34`).

---

## 4. Espaçamento, Raio, Elevação e Movimento

| Categoria | Tokens |
|---|---|
| **Espaço (base 4px)** | `space-1:4` `space-2:8` `space-3:12` `space-4:16` `space-5:20` `space-6:24` `space-8:32` `space-12:48` |
| **Seção** | `section-y-desktop:96px` · `section-y-tablet:64px` · `section-y-phone:48px` |
| **Raio** | `radius-sm:12px` (botões) · `radius-md:16px` (cards) · `radius-lg:24px` · `radius-pill:9999px` |
| **Elevação** | `elev-flat:none` · `elev-ring:0 0 0 1px #e0e2e6` · `elev-raised:0 1px 32% + 0 2px 4px 8% + 0 8px 16px 8%` · `shadow-telemetry-volt: 0 0 12px volt (glow tátil Stitch)` · `shadow-telemetry-blue: 0 0 12px blue (glow seleção Stitch)` |
| **Focus** | `focus-ring:0 0 0 3px rgba(27,97,201,.3)` / `color-mix(in srgb, var(--accent) 30%, transparent)` |
| **Motion** | `motion-fast:150ms` · `motion-base:200ms` · `ease-standard:cubic-bezier(.2,0,0,1)` |
| **Container** | `max-w-container:1200px` · gutter desktop 24px / tablet 16px / phone 12px |
| **Breakpoints** | `sm:640` `md:768` `lg:1024` `xl:1280` `2xl:1536` |

---

## 5. Inventário de Componentes de UI

### 5.1 Base (`src/components/`)

| Componente | Descrição |
|---|---|
| `ThemeToggle.tsx` / `ThemeToggleButton.tsx` | Alternância binária Light/Dark (Telemetry) |
| `Toast.tsx` | Notificações (`useToast`) |
| `ConfirmAlertDialog.tsx` | Diálogo acessível de confirmação destrutiva/crítica |

### 5.2 Scoring — `src/components/scoring/` (130 componentes `.tsx` de produção, +65 testes `.tsx`)

**Placar/arena:** `ScoreboardCard`, `LiveCountersBar`, `CourtBackground`, `PlayerCard`, `MatchHeader`, `WinnerInfo`, `ContextBadges`, `pills-component`.
**Ações:** `ActionBar` (+ `.view`/`.sections`), `SetupModal`, `SetSummaryModal`, `UndoConfirmModal`, `ModalActions`.
**Edição de placar:** `EditScoreModal`, `edit-score-form`, `edit-score-game-points`, `edit-score-summary`, `edit-score-tiebreak-inputs`, `EditScoreModalFooter`.
**Timeline/detalhes:** `MatchTimelineView`, `timeline-rows`, `timeline-filters`, `PointDetailsModal`, `point-details-section`, `PointDetailsNotesModal`, `PointDetailsCloseDialog`, `SectionRenderer`.
**Comentário/áudio:** `CommentModal`, `AudioNotePlayer`.
**Análise:** `GameErrorsHistogram`, `TacticalInsightBanner`, `AnnotationSessionPanel`.

### 5.3 Dashboard — `src/components/dashboard/` (29 componentes `.tsx` de produção)

`MatchCard.tsx`, `match-card-components.tsx` (+ helper `match-card-utils.ts`) e subcomponentes de painel/filtros.

> Observação: `DeleteMatchModal` e `FinishMatchModal` **não existem mais** (removidos no saneamento de legado de 2026-10-01); a confirmação de exclusão é renderizada **inline** em `DashboardPage` (`matchToDelete && ...`, `src/app/dashboard/page.tsx:252`).

### 5.4 Report — `src/components/report/` (31 componentes `.tsx` de produção)

`AdvancedStats` e painéis estatísticos/táticos de relatório.

### 5.5 Demais módulos de componentes (`src/components/`)

| Diretório | Produção (`.tsx`) | Escopo |
|---|---|---|
| `help/` | 24 (+ `help-icons.tsx`) | Academy (`/help`): layout, sidebar, roadmap, busca Fuse.js, fluxograma interativo, cards de planos e primitivas MDX |
| `spectate/` | 6 | Transmissão/acompanhamento ao vivo e cartaz |
| `ui/` | 20 (15 `.tsx` + 5 `.ts`) | Primitivos reutilizáveis (`Button`, `Tabs`, `Modal` LIFO, `Tooltip`, `BrandLogo`, `FormField`, `PasswordInput`, `RouteSkeleton`, `SegmentError`, `ContextSwitcher`, `NotifBadge`, `TabErrorBanner`, etc.) |
| `athlete/` | 11+ | Vinculação a academias, solicitações e badges **`AthleteOriginBadge` / `AvulsoBadge`** |
| `billing/` | 9+ | Checkout Asaas, planos, faturas, franquia gratuita e **banner persistente de degustação/isenção** |

### 5.6 Páginas (componentes locais)

- **Dashboard:** `DashboardTopBar`, `DashboardSidebar`, `DashboardViewRouter` (views `dashboard|annotated|live|pending|history`).
- **Atletas:** `AthleteSearchHeader`, `AthleteListTable`, `EditAthletePersonalFields`, `EditAthleteModal`, `RankingForm`.
- **Match/new (11 componentes + helpers):** `MatchNewHeader`, `PlayerSelection`, `AthleteDropdown`, `SportFormatSection`, `RoundSelector`, `DateTimeSection`, `MatchDetailsSection`, `NewAthleteModal`(+`NewAthleteModalForm`), `ServerSelectionModal`, `DuplicateMatchModal` — mais `index.ts` e `new-athlete-modal.helpers.ts`.
- **Scoring (página):** `ScoringPlayArea`, `ScoringModals`, `ScoringTimelineView`.
- **Report (página):** `ReportPage.view`.
- **Matches/locate:** `LocateMatchesView` (página atual contém apenas `page.tsx`).

---

## 6. Guardrails de Design Obrigatórios

```bash
pnpm test:design   # design-pattern.characterization + dual-theme.characterization + telemetry-integrity + tailwind-utilities (+ tailwind-utilities-contrast)
```

### Evoluções das Ondas 4–11 & Lei de Postel (2026-12-28..30)
- **Layout & Movimento:** `min-h-dvh` em shells/modais, transições explícitas (proibido `transition-all`), `overflow-x: clip` em `html, body` (`src/app/css/base/reset.css`).
- **Modais & A11y:** pilha **LIFO** no primitivo `Modal` (`f1f59f96`), `ConfirmAlertDialog` endurecido, foco/retry nos gates legais, `<h1>` único por tela e contraste Light Mode reforçado.
- **Scoring & Quadra:** `ActionFooter` com wrap responsivo e popover **`Mais`** agrupando ações secundárias (`44dd48e5`); `ScoreboardCard` com formato curto + tooltip completo (`6d7b735a`); `LiveCountersBar` exibindo **`Winners`** (sem duplicar aces); indicador indeterminado real (`Salvando ponto...`); `Quique` com botão contextual `Registrar` e 1º saque/imediato.
- **Gestão & Identidade:** badge `Ao vivo` diferenciado por estado real na aba `Partidas` do Gestor (`5e058e58`), cards clicáveis de Academias com drawer no Suporte (`8c339fa0`), busca inline em `Meus atletas`, `<AthleteOriginBadge />` / `<AvulsoBadge />` e banner persistente de degustação/isenção (`81102ffe`).
- **Lei de Postel & Feedback 0,1s (`b921fc71`):** normalização tolerante na entrada (`postel.ts`, `birthdate-mask.ts`), validação inline imediata e feedback tátil em ações críticas.
- **Hallmark Floor na Academy (`/help`):** sem eyebrows nem labels em `uppercase tracking-wide`, sem setas coladas ao texto de links, ícones SVG inline (`src/components/help/help-icons.tsx`, zero Unicode como ícone) e `:focus-visible` explícito em todos os controles interativos, sempre respeitando os tokens `--telemetry-*` travados neste documento.

Proibições vigentes (`RULES.md` §10):
- Remover/ignorar tokens `telemetry-*`.
- Reintroduzir `bg-gray-*`, `text-gray-*`, `border-gray-*`, `bg-sky-*`, `bg-emerald-*` em `/scoring`, `/dashboard`, `/match/new`, `/atletas`.
- Reverter `/scoring` para quadra sólida opaca ou remover `ScoreboardCard`/`LiveCountersBar`.
- Ressuscitar `*.view.tsx`/`*.rows.tsx` legados pré-telemetria.
