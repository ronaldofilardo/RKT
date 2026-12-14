# PLANO — Marcação de Pique na Quadra (CourtZone)

> **Destinatário:** agente executor (IA ou dev). Este documento é auto-suficiente — não requer a conversa que o originou.
> **Data:** 2026-12-05 · **Status:** **Implementado em 2026-12-13** (Fases 1–6 + Apêndice A/heatmap) · QA manual (§9) pendente.

---

## 1. Objetivo

Permitir que o anotador marque **onde a bola pousou (último pique)** durante a anotação de um ponto em `/match/[id]/scoring`, usando um seletor visual de meia-quadra clicável (Opção 2 — clique livre em coordenadas), com ativação por botão-toggle no footer.

## 2. Escopo

**Entra no escopo:**
1. Toggle "Pique" no footer (botão que liga/desliga; clicou ativa, clicou de novo desativa).
2. Botão "Pique" abaixo de "Como terminou o ponto?" — aparece somente com o toggle ativo; some quando o toggle desativa.
3. Expansão inline com `CourtClickPicker` (SVG de meia quadra, clique marca ponto `{x,y,side}` em %).
4. Lado da quadra derivado da anotação, com botão "Inverter lado" (opção A4).
5. Persistência em `PointLog.annotations.rallyDetails.courtZone` (Json — **sem migration Prisma, sem mudança de API**).

**Fora do escopo (NÃO alterar):**
- `ServeInlinePanel.tsx`, `AceDetailsInlinePanel.tsx`, `ServeFaultInlinePanel.tsx`, `serve-inline.types.ts` (assinatura do `onConfirm` de painel) — a 3ª linha de saque foi **cancelada**.
- `ModalActions.tsx` — o botão "Pique" ao lado de "Observações" foi **cancelado**.
- Cascata de anotação existente (`HowPointEndedBar`, `WhereWinnerBar`, `select-winner`, `PointDetailsModal`, `SectionRenderer`, `use-point-details-modal` exceto injeção de `courtZone`).
- `action-bar-serve-section.tsx` (`ServeSection` — hoje é dead code; não reativar).
- `confirmAce`/`confirmServeFault` em `use-scoring-serve-callbacks.ts` (legado, não usado pela UI — deixar intacto).
- Heatmap de piques (ver Apêndice A — fase futura).
- Gate de assinatura premium (ver Seção 10 — pendência de produto).

## 3. Registro de decisões de produto (conversa de aprovação)

| # | Decisão |
|---|---------|
| D1 | **Entrada única:** o botão "Pique" nas barras **substitui** a 3ª linha do `ServeInlinePanel` e o botão no `ModalActions`. |
| D2 | **Marcação só antes do modal de detalhes:** quando `PointDetailsModal` abre, as barras somem (`scoring-annotation-bars.tsx:21` retorna `null`) — aceito que o botão desapareça nesse período. |
| D3 | **Toggle no footer, junto dos demais botões:** clicou ativa, clicou de novo desativa. **Não é "3º checkbox"** — o footer não tem checkboxes (ACE/DF viraram checkboxes dentro dos cards em `how-point-ended-serve-row.tsx:55-67` e `78-90`). |
| D4 | **Toggle persiste entre pontos** (como os atuais `aceDetails`/`dfDetails` — estado de sessão, sem localStorage). A **marcação** (`courtZone`) reseta a cada ponto. |
| D5 | **Lado da quadra = A4 (derivar + inverter):** regra geral deriva o lado; botão "Inverter lado" no picker cobre exceções (ex.: saque Net que não cruzou). |
| D6 | **Antes de escolher "Como terminou o ponto":** default = **lado do recebedor** (não bloquear o clique). |
| D7 | **Cor da quadra** = mesma dos botões de tipo de quadra em `/match/new` (tokens `--telemetry-court-*`). |
| D8 | **Opções 1 (4 zonas) e 2 (clique) do mesmo tier premium** — gate de cobrança pendente (Seção 10). Implementar a **Opção 2** agora. |

## 4. Arquitetura da solução

### 4.1 Fluxo de dados

```
FOOTER                                BARRAS (abaixo de "Como terminou o ponto?")
pique-toggle-button.tsx               PointAnnotationBars
  piqueEnabled (useState)               └─ <PiqueAnnotationRow>   ← só se piqueEnabled
  use-pique-toggle.ts                        ├─ botão "📍 Pique" (colapsado)
       │                                     └─ CourtClickPicker (expansão inline)
       │                                          │ clique → {x, y, side}
       ▼                                          ▼
scoring-page-layout.ts ── piqueOptions ──► scoring-annotation-bars.tsx (monta objeto `pique`)
       │                                    │  side = deriveCourtSide(flow, currentServer)
       └─ piqueOptions ──► footer          ▼
                                 annotation.flow.courtZone  (usePointAnnotationFlow)
                                           │
              ┌────────────────────────────┴───────────────────────────┐
              ▼ serve (ACE / 1ª falta / DF)                            ▼ rally (WINNER / ERROS)
   onConfirm/onAction recebem courtZone               PointDetailsModalBlock passa courtZone
   → handlers.confirmServerEffect/                    → usePointDetailsModal.confirmPointDetails
     confirmServeError/recordAceDirectly/               injeta details.courtZone
     recordDirectServeError (3º/4º parâmetro)        → handlers.confirmPointDetails(details)
   → createAceRallyDetails/createDoubleFaultRallyDetails(..., courtZone)
              │                                                    │
              └────────────► applyPoint({ rallyDetails }) ◄─────────┘
                                    │
                                    ▼  POST /api/matches/[id]/point
                    buildAnnotationsPayload copia rallyDetails inteiro
                    → PointLog.annotations.rallyDetails.courtZone   (Json, sem migration)
```

### 4.2 Por que `courtZone` vive DENTRO de `rallyDetails` (decisão técnica chave)

- `buildAnnotationsPayload` (`src/app/api/matches/[id]/point/point-route-payload.logic.ts:51,63`) copia o objeto `rallyDetails` **inteiro** para `annotations.rallyDetails` — com `courtZone` dentro, **nenhuma mudança de API é necessária**.
- **Obrigatório:** adicionar `courtZone` ao `RallyDetailsSchema` (`src/schemas/rally-details.ts`). O Zod, por padrão, **remove chaves desconhecidas** — sem isso o campo é silenciosamente descartado no parse do payload (`PointFlowInputSchema.rallyDetails` em `rally-flows.ts:21`).
- Propagação automática após o schema: `rally.ts` → `contracts.ts` (`export *`) → `core/scoring/rally.types.ts` (`RallyDetails`/`RallyDetailsWithAttribution`) → `PointFlow` → `PointLogRow.annotations.rallyDetails` → `PointLogAnnotations`.
- Leitura futura (heatmap): `annotations.rallyDetails.courtZone`.

### 4.3 Contrato de dados

```ts
// src/schemas/rally-details.ts
export const CourtZoneSchema = z.object({
  x: z.number().min(0).max(100),                 // % horizontal da meia quadra
  y: z.number().min(0).max(100),                 // % vertical da meia quadra
  side: z.enum(['server', 'receiver']),          // relativo ao sacador DO PONTO
});
// em RallyDetailsSchema:  courtZone: CourtZoneSchema.optional(),
export type CourtZone = z.infer<typeof CourtZoneSchema>;
```

- `side` é persistido (refinamento sobre `{x,y}` puro): torna a coordenada **inequívoca** — no relatório, `side==='receiver'` ⇒ metade do oponente de `serverId` do ponto. Evita ambiguidade se a derivação mudar após a marcação.
- Tipo re-exportado em `src/core/scoring/rally.types.ts` (padrão dos demais `Contract*`):
  `export type CourtZone = import('@/schemas/contracts').CourtZone;`

### 4.4 Derivação do lado (`deriveCourtSide`)

```ts
// src/app/match/[id]/scoring/derive-court-side.logic.ts  (puro, unit-testável)
type Side = 'server' | 'receiver';
export function deriveCourtSide(input: {
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  step: AnnotationStep;
  winner: 'player1' | 'player2';
  currentServer: 'player1' | 'player2';
}): Side {
  const { howEnded, whereWinner, step, winner, currentServer } = input;
  if (howEnded === 'ACE' || howEnded === 'SERVE_FAULT') return 'receiver'; // D5/D6: alvo do saque
  if (whereWinner === 'sacando') return 'receiver';   // vencedor = sacador → bola pousou do lado do recebedor
  if (whereWinner === 'devolvendo') return 'server';  // vencedor = recebedor → bola pousou do lado do sacador
  if (step === 'details')                            // vencedor já escolhido → lado do PERDEDOR
    return winner === currentServer ? 'receiver' : 'server';
  return 'receiver';                                 // D6: default (antes de howEnded / select-winner)
}
```

- **Exceções (Net que não cruzou etc.):** botão "Inverter lado" no picker (D5/A4).
- **Semântica do flip:** alterna a `side` da exibição; se já existe marcação, atualiza `courtZone.side` mantendo `{x,y}` (a marca "anda" para a outra metade na mesma posição relativa). Usuário pode tocar de novo para reposicionar.

## 5. Fases de implementação

> **Ordem:** F1 → F2 → (F3 ∥ F4 ∥ F5) → F6 → F7. F3/F4/F5 independentes entre si após F1/F2.
> **Regra R-03 (obrigatória):** arquivo de produção ≤ 100 linhas cruas (`pnpm check:r03`). O check **já está vermelho com 30 violações pré-existentes** — meta: **não criar nenhuma violação nova** nem fazer arquivos já listados crescerem. Orçamento por arquivo na tabela da Seção 5.6.

### F1 — Tipos e contrato de dados (zero risco)

| Arquivo | Mudança | Linhas (atual → máx) |
|---|---|---|
| `src/schemas/rally-details.ts` | `CourtZoneSchema` + `courtZone: CourtZoneSchema.optional()` em `RallyDetailsSchema` + `export type CourtZone` | 43 → ~54 |
| `src/core/scoring/rally.types.ts` | `export type CourtZone = ...` (re-export, padrão do arquivo) | 38 → ~40 |
| `src/hooks/scoring-handlers.return.types.ts` | `recordAceDirectly(courtZone?)`, `confirmServerEffect(effect?, direction?, courtZone?)`, `confirmServeError(effect?, direction?, courtZone?)`, `recordDirectServeError(errorType, step, courtZone?)` | 43 → ~46 |
| `src/components/scoring/serve-inline.types.ts` | `onAction: (action, courtZone?) => void`; `onConfirm: (effect?, direction?, courtZone?) => void` — **só os tipos**; componentes de painel não mudam | 13 → 13 |

### F2 — Componentes novos (isolados)

**F2.1 `src/components/scoring/court-colors.ts` (novo, ~10L)**
Extrair o mapa `COURT_COLORS` de `CourtBackground.tsx` (linhas 7-12) para cá e importar de ambos (fonte única — D7). `CourtBackground.tsx` passa a importar (40L → ~35L).

**F2.2 `src/components/scoring/CourtClickPicker.tsx` (novo, ≤100L)**
SVG de meia quadra (lado do recebedor, vista de cima), clique marca ponto.

```ts
interface CourtClickPickerProps {
  courtType: string | null;              // 'CLAY' | 'HARD' | 'GRASS' | null
  side: 'server' | 'receiver';           // lado exibido (relativo ao sacador do ponto)
  selected: CourtZone | null;            // marca atual (pode ser de outro side)
  onChange: (zone: CourtZone) => void;   // grava { x, y, side: props.side }
}
```

- Geometria: `viewBox="0 0 200 400"` — rede em `y=6` (linha branca grossa), linha de fundo em `y=400`, linha de serviço em `y=216`, linha central de saque `x=100` (de `y=6` a `y=216`), gavetas de saque laterais `x=25` e `x=175` (do `y=6` ao `y=216`). Retângulo externo `x=10..190, y=6..400`.
- Fundo: `COURT_COLORS[courtType ?? 'HARD'].bg` (tokens `--telemetry-court-clay/hard/grass`).
- Clique/touch: `const r = svgRef.current.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 100;` (idem `y`), clamp 0-100, `onChange({ x, y, side })`.
- Marcador: `<circle r="9" fill="#fff" stroke="rgb(var(--telemetry-volt))" strokeWidth="3" />` no clique; novo clique **move** o marcador. Marcador só renderiza se `selected?.side === side`.
- `touch-manipulation` + `select-none` no SVG; `aria-label="Quadra — toque onde a bola pousou"`.

**F2.3 `src/app/match/[id]/scoring/use-pique-toggle.ts` (novo, ~12L)**
Hook mínimo (D3/D4): `const [piqueEnabled, set] = useState(false); return { piqueEnabled, onPiqueToggle: () => set(v => !v) };` — persiste enquanto a página vive (não reseta por ponto).

**F2.4 `src/app/match/[id]/scoring/derive-court-side.logic.ts` (novo, ~30L)** — função da Seção 4.4.

### F3 — Footer: botão-toggle "Pique"

| Arquivo | Mudança | Linhas |
|---|---|---|
| `src/components/scoring/pique-toggle-button.tsx` (**novo**, ~30L) | Botão-ícone (ex.: ícone de alvo/📍) com 2 estados: inativo = estilo dos demais botões do footer (`bg-telemetry-elevated border-white/10`); ativo = `bg-telemetry-volt/15 border-telemetry-volt text-telemetry-volt`. `aria-pressed={piqueEnabled}`, `aria-label="Marcar pique na quadra"`. TODO de premium gate aqui (Seção 10). | — |
| `src/components/scoring/action-bar-footer.tsx` | Props `piqueEnabled?: boolean; onPiqueToggle?: () => void` → render `<PiqueToggleButton/>` **ao lado esquerdo de `ActionSecondaryControls`** dentro de um wrapper `flex gap-1.5` no flanco direito | 73 → ~81 |
| `src/components/scoring/ActionBar.view.tsx` | Adicionar os 2 campos na linha única do tipo `Props` + repassar ao `ActionFooter` | 32 → 34 |
| `src/components/scoring/ActionBar.tsx` | +2 campos na interface (repassa via spread) | 34 → 36 |
| `src/app/match/[id]/scoring/scoring-page-controls.tsx` | Prop `piqueOptions?: { piqueEnabled: boolean; onPiqueToggle: () => void }` → `piqueEnabled={...} onPiqueToggle={...}` no `<ActionBar>` | 67 → ~71 |
| `src/app/match/[id]/scoring/scoring-page-layout.tsx` | `const pique = usePiqueToggle();` + `piqueOptions={pique}` em `<ScoringPagePlayArea>` e `<ScoringPageControls>` | 89 → ~93 |

> Nota: `scoring-page-controls.tsx:36` já faz `{...serveOptions}` no `ActionBar` — **não** colocar `piqueEnabled` em `serve.options` (evita crescer `use-serve-inline-controls.ts`, que já viola R-03 com 108L). Por isso o toggle vive em hook próprio (F2.3).

### F4 — Barras: botão "Pique" + expansão do picker

| Arquivo | Mudança | Linhas |
|---|---|---|
| `src/components/scoring/pique-annotation-row.tsx` (**novo**, ≤100L) | Componente novo com: (a) botão colapsado `📍 Pique` (estilo `Section`/pills do projeto; mostra `✓` quando `courtZone` marcado); (b) expansão inline com `<CourtClickPicker>`, label do lado exibido (`Lado: recebedor/sacador`), botões `Inverter lado` e `Limpar`. `useState` local de expandido. Props: `{ disabled, courtType, side, courtZone, onChange }` | — |
| `src/components/scoring/PointAnnotationBars.tsx` | +1 campo `pique?: PiqueRowData` na interface + destructure + bloco `{pique && <PiqueAnnotationRow {...pique} disabled={disabled} />}` **logo após `<HowPointEndedBar>`** (linha 60), antes de `ServeInlineRow` | 93 → ~99 ⚠️ (folga mínima — não adicionar mais nada) |
| `src/app/match/[id]/scoring/scoring-annotation-bars.tsx` | Props novas: `currentServer`, `courtType`. Monta `pique` (objeto `PiqueRowData`) quando `serveOptions?.piqueEnabled`: `{ courtType, side: deriveCourtSide({ howEnded: annotation.flow.howEnded, whereWinner: annotation.flow.whereWinner, step: annotation.flow.step, winner: annotation.flow.winner, currentServer }), courtZone: annotation.flow.courtZone, onChange: annotation.setCourtZone }` | 69 → ~83 |
| `src/app/match/[id]/scoring/scoring-page-play-area.tsx` | `currentServer={derived.effectiveScoreState?.server ?? 'player1'}` e `courtType={match.courtType ?? null}` no `<ScoringAnnotationBarsBlock>` | 82 → ~86 |
| `src/app/match/[id]/scoring/use-scoring-annotation-flow.ts` | Expor `setCourtZone: annotation.setCourtZone` no retorno | 81 → 82 |
| `src/components/scoring/usePointAnnotationFlow.ts` | `courtZone: CourtZone \| null` em `PointAnnotationFlowState` + em `initialState` + `setCourtZone` callback + expor no retorno (reset automático em `backToHowEnded`/`reset` ✓ — linhas 57-63) | 82 → ~94 |

### F5 — Encadeamento do `courtZone` nos pontos

**F5.1 Serve (ACE / 1ª falta / DF):**

| Arquivo | Mudança | Linhas |
|---|---|---|
| `src/app/match/[id]/scoring/scoring-annotation-bars.tsx` | `handleConfirmServe`: `serveControls?.onConfirm(effect, direction, annotation.flow.courtZone)`; `handleSelectFault`: `serveControls?.onAction(type, annotation.flow.courtZone)` | (já na F4) |
| `src/app/match/[id]/scoring/use-serve-inline-controls.ts` | `onAction(action, courtZone?)` e `onConfirm(effect?, direction?, courtZone?)` — **modificar linhas existentes** (incluir `courtZone` nos payloads `requestConfirm` e nas chamadas `handlers.*`). Usar `CourtZone` já importável via linha de import existente de `serve-inline.types`. ⚠️ 108L (violação pré-existente): **crescimento máximo +2L** — preferir editar linhas in-place. | 108 → ≤110 |
| `src/app/match/[id]/scoring/use-serve-match-point-confirm.ts` | `courtZone?: CourtZone` em cada variante de `ServeMatchPointPending` + repassar em `confirmPending` (`recordAceDirectly(courtZone)`, `confirmServerEffect(effect, direction, courtZone)`, `recordDirectServeError(errorType, 'second', courtZone)`, `confirmServeError(effect, direction, courtZone)`) | 97 → ~99 |
| `src/app/match/[id]/scoring/use-scoring-serve-callbacks.ts` | `selectHowEnded`: `onServeAction('ace', flowControls.flow.courtZone)` (linha 46) e `onServeAction('out', flowControls.flow.courtZone)` (linha 53); tipo em `ScoringAnnotationFlowOptions` (`use-scoring-annotation-flow.ts:13`): `(action, courtZone?) => void`. ⚠️ `confirmAce`/`confirmServeFault` (linhas 67-85): **não alterar** (legado sem uso). | 88 → ~90 |
| `src/hooks/useScoringHandlers.modals.service.ts` | `createAceRallyDetails(effect?, direction?, courtZone?)` → `...(courtZone ? { courtZone } : {})`; idem 4º parâmetro em `createDoubleFaultRallyDetails(errorType, effect?, direction?, courtZone?)` | 82 → ~86 |
| `src/hooks/useScoringHandlers.serve-ace.logic.ts` | `recordAceDirectly(courtZone?)` → `createAceRallyDetails(undefined, undefined, courtZone)`; `confirmServerEffect(effect?, direction?, courtZone?)` → `createAceRallyDetails(effect, direction, courtZone)` | 90 → 90 (linhas in-place) |
| `src/hooks/useScoringHandlers.serve-fault-confirm.logic.ts` | `confirmServeError(effect?, direction?, courtZone?)` → `createDoubleFaultRallyDetails(errorType, effect, direction, courtZone)` (linha 42) | 71 → 71 |
| `src/hooks/useScoringHandlers.serve-fault-direct.logic.ts` | `recordDirectServeError(errorType, step, courtZone?)` → só no ramo `step === 'second'` (linha 46): `createDoubleFaultRallyDetails(errorType, undefined, undefined, courtZone)`. Ramo `first` (1ª falta) **não aplica ponto** — `courtZone` permanece no flow e vai ao ponto final (marcação única por ponto). | 75 → 75 |

**F5.2 Rally (WINNER / ERRO FORÇADO / ERRO NÃO FORÇADO):**

| Arquivo | Mudança | Linhas |
|---|---|---|
| `src/app/match/[id]/scoring/scoring-point-modals.tsx` | `<PointDetailsModal courtZone={annotation?.flow?.courtZone} ...>` | 91 → 93 |
| `src/components/scoring/PointDetailsModal.tsx` | +1 linha na interface: `courtZone?: import('@/core/scoring/rally.types').CourtZone;` — flui via `modalArgs` (linha 26) para o hook | 98 → 99 ⚠️ |
| `src/components/scoring/use-point-details-modal.types.ts` | `courtZone?: CourtZone` em `UsePointDetailsModalOptions` | (ver orçamento) |
| `src/components/scoring/use-point-details-modal.ts` | Destructure `courtZone,` + em `confirmPointDetails` (linha 65-69): `if (courtZone) details.courtZone = courtZone;` **antes** de `onConfirm` | 94 → ~97 |
| `src/hooks/point-processor.details.logic.ts` | **Nenhuma mudança** — `rallyDetails: details` (linha 68) já carrega `courtZone` | 96 |

**F5.3 API/persistência: NENHUMA mudança** (`point-route-payload.logic.ts`, rotas, Prisma). Verificar apenas (Seção 8).

### F6 — Testes

1. **`src/app/match/[id]/scoring/__tests__/derive-court-side.logic.test.ts`** (novo) — cobre todos os ramos: ACE→receiver; SERVE_FAULT→receiver; sacando→receiver; devolvendo→server; step details+w winner=servidor→receiver; step details+w winner≠servidor→server; default→receiver.
2. **`src/schemas/__tests__/contracts.rally-details.test.ts`** (existente, adicionar casos) — `courtZone` válido aceito; `x: 101` rejeitado; `y: -1` rejeitado; `side: 'xyz'` rejeitado; rallyDetails sem `courtZone` continua aceito (opcional).
3. **`src/app/api/matches/[id]/point/__tests__/route.helpers.test.ts`** (existente, adicionar caso em `describe('buildAnnotationsPayload')`) — payload com `rallyDetails.courtZone` ⇒ `annotations.rallyDetails.courtZone` preservado **byte a byte** (garante que o Zod não stripou).
4. **`src/components/scoring/__tests__/pique-annotation-row.test.tsx`** (novo, jsdom) — sem `pique` não renderiza; com `pique` renderiza botão; clique expande; clique no picker (mock de `getBoundingClientRect`) grava `{x,y,side}`; `Inverter lado` alterna o side; `Limpar` zera.
5. **`src/components/scoring/__tests__/pique-toggle-button.test.tsx`** (novo) — renderiza inativo; `aria-pressed` true/false; clique dispara `onPiqueToggle`.
6. **Atualizar characterizations** que quebrarem com props novas (props devem ser **opcionais** para minimizar): `ActionBar.characterization.test.tsx`, `ActionBar.finished.test.tsx`, `scoring.page.characterization.test.tsx`, `design-pattern.characterization.test.tsx`. Nunca deletar teste de caracterização sem reescrevê-lo.

### F7 — Verificação final (obrigatória antes de reportar)

```bash
pnpm typecheck          # tsc --noEmit — deve passar
pnpm check:r03          # comparar com a saída PRÉ-EXISTENTE (30 violações): nenhum arquivo deste plano pode aparecer como NOVA violação
pnpm lint
pnpm test               # suíte completa (requer preflight de teste)
```
Opcional seletivo: `node scripts/run-tests.js --ci "pique" "courtZone" "rally-details" "derive-court-side"`.

## 6. Lista consolidada de arquivos

**Novos (6):**
1. `src/components/scoring/court-colors.ts`
2. `src/components/scoring/CourtClickPicker.tsx`
3. `src/components/scoring/pique-annotation-row.tsx`
4. `src/components/scoring/pique-toggle-button.tsx`
5. `src/app/match/[id]/scoring/use-pique-toggle.ts`
6. `src/app/match/[id]/scoring/derive-court-side.logic.ts`

**Modificados (~19):**
`rally-details.ts` · `core/scoring/rally.types.ts` · `scoring-handlers.return.types.ts` · `serve-inline.types.ts` · `CourtBackground.tsx` · `action-bar-footer.tsx` · `ActionBar.view.tsx` · `ActionBar.tsx` · `scoring-page-controls.tsx` · `scoring-page-layout.tsx` · `PointAnnotationBars.tsx` · `scoring-annotation-bars.tsx` · `scoring-page-play-area.tsx` · `use-scoring-annotation-flow.ts` · `usePointAnnotationFlow.ts` · `use-serve-inline-controls.ts` · `use-serve-match-point-confirm.ts` · `use-scoring-serve-callbacks.ts` · `useScoringHandlers.modals.service.ts` · `useScoringHandlers.serve-ace.logic.ts` · `useScoringHandlers.serve-fault-confirm.logic.ts` · `useScoringHandlers.serve-fault-direct.logic.ts` · `scoring-point-modals.tsx` · `PointDetailsModal.tsx` · `use-point-details-modal.ts` · `use-point-details-modal.types.ts`

**Intocados (garantia):** `ServeInlinePanel` · `AceDetailsInlinePanel` · `ServeFaultInlinePanel` · `ServeInlineControls` · `ModalActions` · `action-bar-serve-section` · `HowPointEndedBar` · `WhereWinnerBar` · `SectionRenderer` · `point-details-modal.logic.ts` (`buildRallyDetails`) · `point-processor.*` · API routes · Prisma.

## 7. Fluxos de usuário (comportamento esperado)

1. Footer → toque em **Pique** (fica destacado) → abaixo de "Como terminou o ponto?" aparece o botão **📍 Pique**.
2. Toca em **📍 Pique** → expansão inline mostra a meia quadra no lado derivado ("Lado: recebedor") com a label do contexto.
3. Toca na quadra → marcador `{x,y,side}` gravado em `annotation.flow.courtZone`. Pode tocar de novo para mover.
4. **Inverter lado** alterna a metade exibida (ex.: saque Net). **Limpar** zera.
5. O fluxo de anotação continua **exatamente igual** (ACE/falta → painel de saque; WINNER/ERROS → `WhereWinnerBar` → vencedor → modal). O `courtZone` é anexado silenciosamente no confirm:
   - ACE/falta/DF → `rallyDetails.courtZone` via handlers de saque;
   - Rally → `details.courtZone` injetado em `confirmPointDetails`.
6. Salvo em `PointLog.annotations.rallyDetails.courtZone`. **Um ponto pode ser confirmado sem marcar pique** (campo opcional em toda a cadeia).
7. Toggle **desligado** → botão some da barra (marcação já feita permanece no flow até o ponto encerrar).
8. Cancelar anotação / novo ponto / undo → `reset` do flow limpa `courtZone`.
9. **Período com modal de detalhes aberto:** barras ocultas ⇒ sem botão Pique (D2 — decisão aceita).

## 8. Verificações de segurança (executar durante a implementação)

- [x] Buscar usos client-side de `RallyDetailsSchema.parse` / `PointFlowInputSchema.parse` antes de POST (`grep -r "PointFlowInputSchema" src`) — só a rota `route-parse.logic.ts` e testes; cliente não parseia.
- [x] Confirmar que `applyPoint` → persist não faz cópia seletiva de campos de `rallyDetails` (`buildAnnotationsPayload` grava `rallyDetails` wholesale).
- [x] Confirmar que undo/redo e replay (`match-fetch-replay.logic.ts`, `timeline-rebuild`, `point-log-merge`) tratam `rallyDetails` como opaco (sim — só leem campos conhecidos).
- [x] `grep -rn "courtZone" src` ao final: todo acesso tipado (casts só em `heatmap-stats.logic.ts` sobre `rawAnnotations`, que é `Record<string, unknown>`).
- [ ] Teste manual de round-trip: anotar ponto com pique → abrir timeline/detalhes do ponto → campo presente; anotar sem pique → sem erro.

## 9. Critérios de aceite (QA manual em `/match/[id]/scoring`)

1. Footer exibe o toggle; clicou ativa (destaque), clicou de novo desativa.
2. Só com toggle **ativo** o botão "Pique" aparece abaixo de "Como terminou o ponto?"; desliga → some imediatamente.
3. Picker abre com o lado correto: ACE/1ª falta → recebedor; `sacando` → recebedor; `devolvendo` → sacador; rally com vencedor → lado do perdedor; antes de `howEnded` → recebedor.
4. "Inverter lado" troca a metade; "Limpar" apaga; novo clique move o marcador.
5. Cada tipo de ponto persiste `courtZone`: ACE com e sem detalhes; 1ª falta Out (o ponto final); DF com e sem detalhes; WINNER; ERRO FORÇADO; ERRO NÃO FORÇADO.
6. Pontos **sem** pique continuam salvando normalmente (opcionalidade).
7. Cor da quadra do picker = cor do tipo de quadra da partida (CLAY/HARD/GRASS).
8. Marcação **não** aparece/comporta-se após abrir o modal de detalhes (barras ocultas) e **reseta** no próximo ponto.
9. Anotação com toggle ligado não altera nenhum passo da cascata existente (regressão visual/fluxo = zero).

## 10. Pendências abertas (NÃO implementar agora)

1. **Gate premium (D8):** definir em qual camada o `piqueEnabled` será bloqueado para não-assinantes. Ponto único: `pique-toggle-button.tsx` (deixar `// TODO(premium): condicionar renderização ao entitlement`). Enquanto isso, feature visível para todos (dev).
2. **Visual do toggle ativo / label do botão** — definir no polish (estilo atual proposto: volt).
3. **Persistência do toggle entre sessões** (localStorage) — opcional, hoje é estado de sessão (D4).
4. **1ª falta vs ponto final:** marcação única por ponto ("último clique vale"). Se produto quiser marcar a falta 1º separadamente, será preciso campo em `firstFaultDetail` (fora do escopo).
5. **Opção 1 (4 zonas)** — mesmo tier premium; implementar apenas se produto pedir fallback.

## 11. Riscos conhecidos

| Risco | Mitigação |
|---|---|
| R-03 (≤100L): `PointAnnotationBars` (93L) e `PointDetailsModal` (98L) têm folga mínima | Extrair para arquivos novos (`pique-annotation-row.tsx`); props **opcionais**; medir com `pnpm check:r03` após cada fase |
| Zod stripa `courtZone` se esquecer no schema | F1 primeiro + teste 3 (round-trip) |
| `use-serve-inline-controls.ts` já viola R-03 (108L) | Editar linhas in-place, máx. +2L; toggle fora desse hook (F2.3) |
| Estado de `flow.winner` inicial é `player1` (falso positivo na derivação) | `deriveCourtSide` só usa `winner` quando `step === 'details'` |
| Props novas quebram characterizations | Props opcionais + atualizar testes afetados (F6.6) |
| Match-point confirm é assíncrono (pending) | `courtZone` vai **dentro** do payload pending (F5.1) — capturado no momento do request |

## Apêndice A — Heatmap de piques (EXECUTADO em 2026-12-13)

Implementado conforme descrito, com ajustes: **sem toggle Todos/P1/P2** — a seção mostra o quadro agregado e a **legenda com contagem por atleta** (`player1`/`player2` vindos do split por `winner` do ponto).

- `src/core/report/heatmap-stats.logic.ts` (novo): `computeHeatmapData(points)` → `{ total, points, player1, player2, visible }`; lê `timelinePoints[n].rallyDetails.courtZone` com fallback `rawAnnotations.rallyDetails.courtZone`; `visible` exige `HEATMAP_MIN_POINTS = 3`.
- `AdvancedMatchStats.heatmap?` (opcional) preenchido em `compute-stats.ts`.
- `src/components/report/CourtHeatmap.tsx` (novo): canvas 200×400, sem libs — cada pique vira gradiente radial acumulado em `globalCompositeOperation='lighter'` (efeito KDE/blur), linhas da quadra por cima, marcador branco com anel volt; cor de fundo = `courtType` (tokens CLAY/HARD/GRASS).
- `src/components/report/advanced-stats-heatmap-section.tsx` (novo): `<HeatmapSection>` — `null` quando `!heatmap.visible`; posicionada em `AdvancedStats.tsx` **entre `FioDoJogoSection` e `ServeSection`**.
- Testes: `heatmap-stats.logic.test.ts` (5) e `advanced-stats-heatmap-section.test.tsx` (2).
