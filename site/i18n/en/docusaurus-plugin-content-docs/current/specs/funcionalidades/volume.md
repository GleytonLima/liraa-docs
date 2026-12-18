# Feature: screens ready for the real data volume (Phase 3)

- **Status:** Implemented in steps 2 and 3 (`liraa-app`, 2026-11-28). Approved after the EGM review.
- **Basis:** test with 44 strata (2026-11-28); [experience decisions, real volume](../../ux/decisoes-de-experiencia.md#volume-real-de-dados);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC first);
  [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md) (Padrão Digital de Governo).
- **Changes:** [plan and draw](plano-e-sorteio.md) F-PLA-001 and F-SOR-001 (replaces the tabs and the
  single list with list and detail). Keeps the navigation bar of the [journey](jornada.md) F-JOR-008.
- **Domain rules:** RN-AMO-008 (composition of strata) and RN-SOR-005 (check), in
  [business rules](../dominio/regras-negocio.md).
- **Scope:** steps 2 (sampling plan) and 3 (neighborhoods and draw) of the survey journey.

## Context

The LIRAa is a sample survey of *Aedes aegypti* carried out by the municipality. The municipal
coordinator divides the municipality into **strata** (groups of 8,100 to 12,000 properties,
RN-AMO-008), lists the **neighborhoods** of each stratum with their **blocks**, and the app
**draws** the blocks the agents will visit. In the app, this is done in a six-step journey, shown in
a step-by-step assistant (the *Wizard* of the Padrão Digital de Governo): a **steps panel** at the
top, the content, and the **navigation bar** at the end ([journey](jornada.md)). This spec covers
steps 2 and 3, where the work is done stratum by stratum. The user is the coordinator, in the PC
browser, typing from spreadsheets and field forms.

## Problem

Steps 2 and 3 were designed and tested with 1 to 5 strata. On 2026-11-28, in a test with 44
strata on the PC (1366 × 850 px window, side menu open):

- **Sampling plan:** the page is about 3,200 px tall; the list of strata alone takes up
  2,700 px. The stratum detail stays at the top while the chosen item is at the end of the list.
  "Add stratum", the municipality totals and the navigation bar only appear after scrolling
  through the whole list.
- **Neighborhoods and draw:** the 44 stratum tabs need 5,268 px in an 868 px strip.

Based on RN-AMO-008, we estimate that a large municipality has **hundreds** of strata (estimate; see
the open item in F-VOL-001).

## Goal

In steps 2 and 3, with up to 500 strata, the coordinator finds any stratum in a few seconds,
always sees the actions and the totals, and moves from one stratum to the next without leaving the
keyboard.

## Alternatives considered

- **Keep the tabs and add search:** the tabs still require horizontal scrolling and do not
  show the status of each stratum. Discarded.
- **Selector with search on the PC too:** hides the overview (which strata are missing). Kept only
  for narrow screens (F-VOL-003). The [real volume in the experience decisions](../../ux/decisoes-de-experiencia.md#volume-real-de-dados)
  already pointed to the side list as preferred.
- **Paginated list (blocks of 50):** adds one more navigation with no gain over a list with its own
  scrolling and search. Discarded.
- **Editable table in step 2** (properties and blocks of all strata in a grid): it is the fastest
  for typing hundreds of strata, but it replaces a screen already implemented (F-PLA-001) and loses
  the calculated summary and the warnings per stratum. Kept as an idea for the
  [import](importacao.md) spec (see "Out of scope").

**Choice:** list and detail side by side, with search and filters. First we solve finding and
navigating; batch typing and drawing come in a following spec, which reuses this list.

## F-VOL-001 — Reference volumes

| Record | Common case | Design volume |
|---|---|---|
| Strata per survey | 1 to 10 | **500** |
| Neighborhoods in a stratum | 1 to 10 | **60** |
| Blocks drawn in a stratum | 10 to 100 | **300** |

- The acceptance criteria use **500 strata of 5 neighborhoods** for the lists and **one heavy
  stratum (60 neighborhoods, 300 blocks drawn)** for the detail.
- The app imposes no limit: above these volumes it keeps working, with no time guarantee.

**Pending confirmation:** the largest real number of strata and of neighborhoods per stratum.
Probable source: `.lira` files (export from the official program) of state capitals, or the
coordinators interviewed ([what has not yet been validated](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
If the real numbers exceed these volumes, this spec is revised.

## F-VOL-002 — Status of each stratum

Each stratum has **a single status** in each step. It appears in the list item, defines the
filters (F-VOL-004) and the counts. When more than one condition applies, the first in the table
wins.

**Step 2 (sampling plan):**

| Order | Status | Condition |
|---|---|---|
| 1 | Missing data | stratum properties or blocks not entered (zero or empty) |
| 2 | With warning | properties outside the recommended composition (RN-AMO-008) |
| 3 | Ready | none of the above |

**Step 3 (neighborhoods and draw):**

| Order | Status | Condition |
|---|---|---|
| 1 | Incomplete plan | "Missing data" in step 2 |
| 2 | No neighborhoods | no neighborhood with blocks |
| 3 | Neighborhoods don't match | sum of the neighborhoods' blocks different from the stratum total (RN-SOR-005) |
| 4 | Outdated random draw | drawn, but properties, blocks or neighborhoods changed afterwards (F-SOR-002) |
| 5 | Not drawn | not drawn yet |
| 6 | Drawn | none of the above |

- The list item shows the stratum number and a line with the status. In step 2, when
  "Ready", the line shows the numbers ("9,000 properties · 429 scheduled"); in step 3, when
  "Drawn", it shows "N blocks drawn".
- The stratum detail still shows **all** the warnings, not only the one that defines the status.
- Step 2 does not consider the neighborhoods' sum: it is checked in step 3.

**Acceptance criteria:**

1. A stratum with no properties appears as "Missing data" in step 2 and "Incomplete plan" in step 3,
   even though 0 properties is outside the recommended composition.
2. A drawn stratum whose neighborhoods changed and whose sum does not match appears as
   "Neighborhoods don't match".
3. In each step, the sum of the counts of all statuses equals the total number of strata.

## F-VOL-003 — List and detail

### On the PC (window 900 px wide or more)

- **Totals** strip at the top of the content, above the list and the detail:
  - step 2: strata, scheduled properties, blocks in the sample;
  - step 3: strata drawn (X of N) and blocks drawn.
- Below it, two columns, **each with its own scrolling**: on the left the list of strata; on the
  right the chosen stratum.
- The height of the Wizard block is limited to the visible area of the window, so that the steps
  panel, the totals strip, the top of the list, the detail header and the navigation bar are
  always in view. What does not fit scrolls inside its column.
- At the top of the list column: search and filters (F-VOL-004) and, **only in step 2**, "Add stratum".
- In the detail header: "Stratum 12 of 44" (stratum number and total number of strata) and the
  **‹ Previous** and **Next ›** buttons, in pagination format (left and right arrows; up and down
  arrows would read as "move"). In step 2, **"Remove stratum N"** sits at the end of the
  stratum card, away from the navigation.
- The 900 px width is that of the browser window. With the fixed side menu open, the content area
  is smaller; the two-column layout remains.

### Below 900 px

- At the top of the content, a **stratum selector** shows the chosen stratum and its status, with
  the previous and next buttons beside it.
- Tapping or clicking the selector opens the list in full screen, with search, filters and (step 2)
  "Add stratum". The list closes with the close button, the Esc key or the system back button;
  choosing a stratum closes it automatically. Focus returns to the selector.

**Acceptance criteria** (500 strata of 5 neighborhoods; window maximized on a 1366 × 768 px screen,
visible area of about 1366 × 650 px; fixed side menu open):

1. Step 2, without scrolling the page: steps panel, totals strip, search, filter, "Add
   stratum", at least 2 list items (5 from 768 px of visible area), the detail header, the two
   stratum fields, the calculated summary and the navigation bar.
2. Step 3 with the heavy stratum, without scrolling the page: steps panel, totals strip, search,
   filter, at least 2 list items (5 from 768 px), the detail header, the start of the
   neighborhoods table and the navigation bar. The rest of the detail scrolls inside the column.

Measurement note (phase 3, 2026-11-28): at 650 px of visible height, the fixed parts take up almost
everything. To fit, in steps 2 and 3 on the PC the description below the title is removed, the title
and the totals sit on the same line, the bar is shorter and, in windows up to 800 px tall, the steps
panel is compact. The original criterion of 5 items is only met with 768 px of visible area.
3. Choosing stratum 480 in the list does not move the list or the page.
4. At 375 × 812 px, the selector and the detail header appear without scrolling.

## F-VOL-004 — Search and filters

They appear when the survey has **more than 10 strata**. With 10 or fewer, the list is simple,
including in the full-screen view on the phone.

- **Search:**
  - by stratum number: shows the strata whose number contains what was typed, with the exact
    number first and the others in ascending order;
  - in step 3, also by neighborhood name, ignoring accents and case ("sao" finds "São
    Jorge"). The item shows the neighborhood found. Results by number come before those by neighborhood.
- **Filter:** a "Status" select field with "All" and one option per status of F-VOL-002,
  each with its count ("Missing data (50)"). Only one status at a time. Search and filter
  combine. (A select field takes one line; buttons per status would take up to four.)
- No results: "No stratum found" and the "Clear search and filters" button.
- Search and filter last while the screen is open; they are not saved.

**Acceptance criteria** (500 strata):

1. Typing "123" leaves only stratum 123 in the list.
2. Typing "12" shows 12 first and then 112, 120 to 129, 212, 312 and 412.
3. In step 3, typing "sao" shows the strata with a "São ..." neighborhood and the neighborhood name in the item.
4. With 11 strata, search and filters appear; with 10, they do not.

## F-VOL-005 — Navigation between strata

- The selection is stored by **stratum number**, not by position in the list.
- **Previous** and **next** go through the **visible list** (with search and filter applied). On the
  first and last visible item, the corresponding button is disabled; there is no wrap-around.
- **Alt + ↑** and **Alt + ↓** do the same, **even with focus on a field** of the stratum. Before
  switching, the value being typed is saved. After switching, focus goes to the first
  field of the new stratum.
- If the search or the filter hide the chosen stratum, it stays in the detail, the list does not
  scroll, and "next" goes to the first visible item with a higher number (previous, to the last with
  a lower number).
- When **adding** a stratum (step 2), search and filter are cleared, the new stratum is chosen, the
  list scrolls to it and focus goes to the first field.
- When **removing** the chosen stratum, the one with the same number (the next one, which was
  renumbered) becomes chosen or, if it was the last, the new last one.

**Acceptance criteria:**

1. Alt + ↓ on stratum 44, with focus on the properties field and a value typed, saves the value, goes
   to 45, scrolls the list to it and puts focus on the properties field of 45.
2. With the "Not drawn" filter active, "next" skips the drawn strata.
3. Adding a stratum with the "Ready" filter active clears the filter and shows the new stratum chosen.

## F-VOL-006 — Performance

Measured in Chrome with the DevTools Performance tab, CPU throttled 4× (simulates a modest PC),
500 strata of 5 neighborhoods:

1. Open step 2 or 3: up to **1 s** between the click on the step and the list appearing and accepting clicks.
2. Type in a stratum field: each key processed in up to **100 ms**.
3. Switch stratum: up to **200 ms** between the click (or shortcut) and the new detail on screen.
4. While typing, no task above 100 ms caused by saving.

**Measurement (phase 6, 2026-11-28).** Done in the app's browser, in development mode (slower
than the production build), with 500 strata of 5 neighborhoods and a visible area of 1366 × 650 px.
The browser used does not allow CPU throttling; the "with 4×" column is the estimate multiplied by 4.

| Criterion | Measured | With 4× (estimate) | Limit |
|---|---|---|---|
| 1. Open step 2 / step 3 | 82 ms / 73 ms | about 330 ms | 1 s |
| 2. Process a key | 3 ms of processing, 48 ms until the screen updates | about 190 ms until the screen, in the worst case | 100 ms |
| 3. Switch stratum | 8 ms | about 32 ms | 200 ms |
| 4. Save (recalculate 500 strata and store again) | 10 ms, no task above 50 ms | about 40 ms | 100 ms |

None of the fixes planned in phase 6 was needed; virtual scrolling was not adopted. Criterion 2
is the only one that, multiplied by 4, may exceed the limit: the time is almost all screen
rendering, not calculation. It still needs confirmation in Chrome with the CPU throttled in DevTools.

## Risks and limits

- **Unknown real volumes** (F-VOL-001): if they are larger, revise the spec.
- **Cost of saving:** today each save recalculates and stores the whole survey. With 500
  strata it measured 10 ms (phase 6); no mitigation.
- **Shortcuts:** Alt + ↑/↓ may collide with shortcuts of the browser, the system or screen readers.
  Test with NVDA in Chrome and Edge; if it collides, change the shortcut before delivering.
- **Renumbering on removal** (already exists today): removing stratum 3 renumbers all the following
  ones, including those already drawn whose lists were handed to the agents. With hundreds of strata
  the effect grows. It is not solved here; it is recorded for a spec of its own.

## Out of scope for this version

- Consolidated report (step 4) and review (step 5): next version of this spec, with the same patterns.
- **Pasting a list of strata** from a spreadsheet: [import](importacao.md) spec. **Editable
  table** and **drawing all pending strata**: a spec of its own, which uses the list from this one.
- Keeping the chosen stratum between steps or on page reload (for example, in the URL).
- Limit or warning on the number of strata.
- Changing the renumbering when removing strata, or any RN-* rule.
- Home screen list of surveys and admin area adapted to the volume.

## Implementation plan (completed on 2026-11-28)

Repository `liraa-app`. The calculation library (`liraa-calculadora-typescript`) does not change: only
the function it already exports, `alertasComposicaoEstrato`, is used.

### Files

| File | Action |
|---|---|
| `src/app/core/texto.ts` | Create: `normalizarTexto` (no accents, lowercase), extracted from `gerenciar.page.ts` |
| `src/app/levantamento/gerenciar.page.ts` | Change: use `normalizarTexto` |
| `src/app/levantamento/estratos.ts` | Change: status, search and navigation functions (phase 1) |
| `src/app/levantamento/jornada.ts` | Change: use `estratoCompleto` and `temBairros` from `estratos.ts` |
| `src/app/levantamento/lista-estratos.component.ts`, `.html`, `.scss` | Create: list component |
| `src/app/levantamento/levantamento.module.ts` | Change: declare the component |
| `src/app/levantamento/_jornada-telas.scss` | Change: move `.lista` and `.item-estrato` to the component |
| `src/app/levantamento/plano.page.ts`, `.html`, `.scss` | Change: list and detail, totals at the top, navigation |
| `src/app/levantamento/sorteio.page.ts`, `.html`, `.scss` | Change: same; remove `ion-segment` and `rotuloAba()` |
| `src/global.scss` | Change: `.layout-jornada.lista-detalhe` modifier and full-screen modal |
| `src/app/core/levantamento.objectmother.ts` | Change: `gerarLevantamentoVolume` |
| `src/app/app.component.ts` | Change: expose the generator only in development |
| `src/app/levantamento/estratos.spec.ts`, `jornada.spec.ts`, `sorteio.page.spec.ts` | Change: new cases |
| `src/app/levantamento/lista-estratos.component.spec.ts`, `plano.page.spec.ts` | Create |
| `package.json` | Only if phase 6 adopts virtual scrolling: `@angular/cdk@^17` |

### Pure functions in `estratos.ts`

- `estratoCompleto(e)`: properties > 0 and blocks > 0 (the entered value or, in old surveys, the
  sum of the neighborhoods). Replaces `completo()` from `plano.page.ts` and the local function in `jornada.ts`.
- `temBairros(e)`: some neighborhood with blocks > 0. Replaces the one in `jornada.ts`.
- `situacaoPlano(e)`: `'falta-informar' | 'com-alerta' | 'pronto'`. "With warning" uses
  `alertasComposicaoEstrato(imóveis)` from the calculator, **not** `conferencia().alertas` (which includes
  the neighborhoods' sum and would flag almost every stratum in step 2).
- `situacaoBairros(e)`: the six statuses of step 3, in the order of F-VOL-002. "Neighborhoods don't match"
  compares `somaQuarteiroesBairros` with `quarteiroesEstrato` from `conferencia(e)`.
- `filtrarEstratos(itens, busca, filtro, buscarBairros)`: returns the visible numbers in the order of
  F-VOL-004, using `normalizarTexto`.
- `vizinho(visiveis, atual, direcao)`: number of the previous or next stratum by the rule of F-VOL-005.

### Component `app-lista-estratos`

- Inputs: `itens` (list of `{ numero, situacao, rotuloSituacao, linha, bairros? }`, calculated by the
  screen), `selecionado` (number), `filtros` (`{ codigo, rotulo }[]` of the step), `buscarBairros`
  (step 3), `podeAdicionar` (step 2).
- Outputs: `selecionar(numero)`, `adicionar()`, `visiveisMudou(numeros[])`.
- Keeps the search and the filter, shows the counts, scrolls to the chosen one (`scrollIntoView` with
  `block: 'nearest'`) and handles Alt + ↑/↓ (`HostListener` on the document, with `preventDefault`),
  first asking the screen to save the pending value (output `antesDeTrocar`).
- `*ngFor` with `trackBy` by number.
- The list styles leave `_jornada-telas.scss` and go to the component's `.scss`.

### Screens

- **Calculation once per change:** each screen builds `itens` and the totals when the survey arrives
  from the store and, while typing, recalculates only the edited stratum. The templates stop calling `programados`,
  `totais`, `resumo`, `alertas` and `situacao` on every change detection cycle.
- **Pending value:** the screen marks the stratum as pending on `ionInput` and saves on `ionChange` or
  before switching stratum.
- **Selection** by number; when receiving the survey from the store, if the number no longer exists,
  applies the removal rule of F-VOL-005 (today step 2 adjusts to the last one and step 3 goes back to the first).
- **Focus:** after adding or switching, waits for the survey to come back from the store and calls `setFocus()`
  on the first `ion-input`.

### Layout

- `global.scss`: modifier `.layout-jornada.lista-detalhe` (only in steps 2 and 3; the other screens
  do not change), from 900 px:
  `height: calc(100dvh - 56px - 48px)` (header and margins), flexible column; both columns with
  `min-height: 0` and `overflow-y: auto`. Below 900 px, no height limit.
- If criterion 1 of F-VOL-003 does not fit in the measurement, in this order: hide the description below the
  title, reduce the margins, compact the steps panel.
- Full screen below 900 px: `ion-modal` with the new class `modal-tela-cheia`. The current class
  `modal-liraa` only takes up the whole screen below 600 px.

### Test data

- `gerarLevantamentoVolume(estratos, bairros)` in `levantamento.objectmother.ts`, generating
  `EstratoApp` with all the statuses of F-VOL-002 (some with no properties, with warning, with no neighborhoods,
  with neighborhoods that don't match, drawn, outdated), so that every filter has a count.
- In development (`environment.production` false), `AppComponent` exposes
  `window.liraaDev.gerarVolume(500, 5)`, which stores the survey through the store. It does not exist in the
  production build.

### Phases

Each phase ends with `npm test` and `npm run build` with no errors. (`npm run lint` has been broken since
before this spec.)

1. `normalizarTexto` and pure functions in `estratos.ts`, with tests; `jornada.ts` and `gerenciar.page.ts`
   start using them.
2. Component `app-lista-estratos` and step 2 using the component (still with no height limit).
3. Layout on the PC: `.lista-detalhe` modifier, totals at the top, detail header, navigation and
   shortcuts in step 2.
4. Phone: selector and full-screen list in step 2.
5. Step 3: replace `ion-segment` with the component, step 3 totals, empty state (`#semEstratos`)
   inside the new layout.
6. Performance: generate 500 × 5 and the heavy stratum, measure F-VOL-006. If it fails, in this order:
   recalculate only the changed stratum when saving (today `atualizarPlano` runs on all of them), remove the
   `console.log` of the whole survey in `levantamento.service.ts`, and lastly virtual scrolling
   (`@angular/cdk/scrolling`, scrolling with `scrollToIndex`).
7. Browser validation (manual, with measurements noted in the PR) at 1366 × 768 and 375 × 812 px;
   update F-PLA-001 and F-SOR-001 in [plan and draw](plano-e-sorteio.md), record the
   problem of the 44-strata test as solved in steps 2 and 3 and add to the skill
   `liraa-app/.claude/skills/padrao-digital-govbr/SKILL.md` the list-and-detail pattern for large
   volumes.

### Test cases

- `estratos.spec.ts`:
  - status of each row of the two tables of F-VOL-002, including ties;
  - the sum of the counts equals the total;
  - search: "123", "12" (order), "sao" with accents and case, number before neighborhood;
  - `vizinho`: edges, active filter, hidden chosen stratum.
- `lista-estratos.component.spec.ts`:
  - 10 strata without search, 11 with;
  - filter counts;
  - empty list and "Clear search and filters";
  - Alt + ↓ inside a field asks for saving before switching;
  - choosing does not change the scrolling.
- `plano.page.spec.ts`:
  - adding clears filters, chooses and focuses the new stratum;
  - removing keeps a valid selection;
  - "With warning" does not depend on the neighborhoods.
- `sorteio.page.spec.ts`: no tabs; totals "X of N drawn".
