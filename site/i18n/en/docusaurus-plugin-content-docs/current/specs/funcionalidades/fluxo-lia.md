# Feature: LIA flow (no strata and no draw)

- **Status:** Implemented (2026-11-30) in calculator 0.0.6, published on npm on 2026-11-30, and in
  `liraa-app`. Approved on 2026-11-28 (reviewed with EGM).
- **Depends on:** [files for surveillance](arquivos-svs.md) (`.lia` generator, `salvarArquivo`,
  Delivery rule).
- **Basis:** [journey](jornada.md) ("Out of scope for Phase 1: … LIA flow without strata");
  [experience decisions](../../ux/decisoes-de-experiencia.md);
  [submissions API](api-envios.md); [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md);
  [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (map colored by IIP).
- **Domain rules:** RN-GER-001 to RN-GER-003, RN-TIPO-001, RN-TIPO-002, RN-CON-001, RN-CON-003,
  RN-IND-001 to RN-IND-006.

## Context

With fewer than 2,000 properties the municipality does the **LIA** (RN-TIPO-001). In the official
program the LIA is a single screen (`TFormLIA`): total properties, percentage and scheduled
properties, the municipality's consolidated report, the per-species check, the indices and the
`.lia` file. There are no strata, neighborhoods or draw (RN-TIPO-002).

Before this spec, the app told users to "use a single stratum". As a result:

- the LIA goes through the sampling plan and draw steps, which it does not have;
- the single stratum calculates the sample by the LIRAa rule (RN-AMO-001), not by the LIA percentage;
- the single stratum enters the classification of strata by risk, which does not apply to the LIA.

## F-LIA-001 — LIA journey

The type is always **derived** from the total properties in the registration (RN-TIPO-001), never
stored. In the LIA the journey has 4 steps:

| Step | Screen | Completed when |
|---|---|---|
| Registration | `levantamentos/gerenciar/:id` | municipality (name, state and IBGE, from `estados.json`), period start and end and total properties (1 to 1,999) filled in |
| Consolidated report | `levantamentos/registrar/:id` | the 13 field data fields filled in (`CAMPOS_DADOS_CAMPO`, zero counts as filled in) and `criticarDadosCampo` with no pending issues |
| Review | `levantamentos/revisao/:id` | the user moved on through the review with the current data ([journey](jornada.md) F-JOR-009) |
| Delivery | `levantamentos/entrega/:id` | as in [files](arquivos-svs.md) F-ARQ-004: `.lia` file generated with the current data, or submission to the server made **as LIA** |

- The LIRAa keeps the 6 steps of F-JOR-001.
- The rule of F-JOR-002 applies the same way: a step is only completed if the previous ones are.
- The journey logic now identifies the steps by **name** (`'consolidado'`, `'entrega'`),
  not by number: today `jornada.ts` tests `numero === 4` for the text "Continue: summary for
  stratum X", and in the LIA step 4 is the Delivery.

**Navigation in the LIA:**

- Registration → **"Next"** goes to the consolidated report (today `gerenciar.page.ts` `save()` always
  goes to `plano/:id`).
- Consolidated report → **"Back"** goes to the registration (today `registrar.page.ts` `anterior()`
  always goes to `sorteio/:id`).
- Consolidated report → **"Next: review"** uses the same condition as the step: with an empty field,
  it does not move on; a notice lists the missing fields ("Still empty: Containers (Aedes
  albopictus). Enter 0 when there are none."), the fields are marked with "Required. Enter 0 if
  there are none." and focus goes to the first one. The Review and the Delivery, opened from the
  steps indicator, give the same list instead of "Complete the summary" (2026-12-01, after a test
  on the site: the button let the user through and the Review only said "Complete the summary").
- The steps indicator and the navigation bar show only the 4 steps.
- Opening `plano/:id` or `sorteio/:id` of a LIA: a route guard redirects to
  `levantamentos/gerenciar/:id` with `replaceUrl`, without notice. If the survey does not exist, the
  current behavior applies (back to the list).
- On save, the registration passes the new type in the navigation itself: the write reaches the
  store after the navigation, and the guard would read the old type (LIA → LIRAa would go back to
  the registration).

**Acceptance criteria:**

1. A survey with 1,000 properties shows 4 steps; "Next" in the registration opens the consolidated
   report.
2. Opening `levantamentos/plano/:id` of that survey opens the registration.
3. With the consolidated report completed and the review not done, the next step is "Continue: review"
   (the Review got its own screen and condition in F-JOR-009).
4. With everything filled in except "Containers — Aedes albopictus", "Next: review" stays on the
   consolidated report, says which field is missing and marks it; typing 0 removes the mark and the
   button moves on.

## F-LIA-002 — Sample in the registration

- The result that already appears **while typing** the total properties now says what happens next,
  without the "use a single stratum" note:
  > **LIA — 33% of properties**: 330 properties scheduled, spread across the whole urban area (do
  > one, skip two). There are no strata and no random draw.
- With up to 400 properties: "**LIA — 100% of properties**: inspect all 400 properties."
- **Scheduled properties** are always calculated on the fly, `calcularAmostraLIA(total)`, and never
  stored. Changing the total from 1,000 to 1,600 changes the scheduled count from 330 to 320 on
  every screen.

**Type change.** Changing the total may change the type. Nothing is deleted and there is no
confirmation, because nothing is lost; the registration shows a note when there is stored data of
the other type:

- LIA with LIRAa strata (some stratum with properties, neighborhoods or field data): "The 3
  registered strata are kept and come back if the total is 2,000 or more."
- LIRAa with a LIA consolidated report (some field filled in): "The LIA summary is kept and comes
  back if the total is less than 2,000."

**Prerequisite:** today the registration reads the survey back through `Levantamento.deserialize`,
which drops fields (typed `quantidadeQuarteiroes`, draw date and signature), and writes the strata
back. The registration now writes only the form fields and keeps the strata as they are
saved.

**Acceptance criterion:** 2,500 properties with 2 drawn strata → 1,000 → 2,500: the 2 strata
come back with the typed blocks and a valid draw (not outdated).

## F-LIA-003 — LIA consolidated report

Same screen and same fields as the LIRAa consolidated report (Field Form Summary), **once, for the
municipality**:

- Without the list of strata (the LIRAa accordion). Title: "Municipality summary · 330 properties
  planned".
- Fields (RN-CON-001): properties inspected; *Ae. aegypti* in vacant lots (TB) and in other
  properties; containers with *Ae. aegypti* by type (A1, A2, B, C, D1, D2, E); *Ae. albopictus* in TB
  and in others; containers with *Ae. albopictus*. All required (RN-CON-003).
- **Check:** `criticarDadosCampo`, unchanged. It already does the per-species check (RN-CON-003);
  the LIRAa combined check (RN-CON-002) never appears when the per-species check passes.
- **Indices alongside, live**, only when there is no check failure ("with Verifique!, the indices
  are not calculated", RN-CON-003), in the same component as the LIRAa (`ResumoIndicesComponent`)
  in LIA mode:
  - IIP and IB of both species (RN-IND-001, RN-IND-002);
  - ITR from A1 to E (RN-IND-003);
  - loss in the sample (RN-IND-004), **empty when inspected ≥ scheduled**;
  - % of positive properties in TB and in others, per species (RN-IND-005);
  - **municipality risk** (RN-IND-006) instead of "Strata by risk".
- Saves on leaving and on moving on, like the LIRAa consolidated report (there is no automatic
  saving).

**Acceptance criteria** (Alvarães – AM, 1,000 properties, 330 scheduled):

1. 300 inspected; *Ae. aegypti* 2 in TB and 4 in others; containers A2 3, B 4, D2 2, the others 0;
   *Ae. albopictus* all 0. Result: IIP 2.0; IB 3.0; ITR A2 = 33.3%, B = 44.4%, D2 = 22.2%;
   loss 9.1%; TB 0.7% and others 1.3%; risk **Medium**.
2. Same as 1, but with containers A2 1, B 2, D2 1 (4 in total, for 6 positive properties): the
   message "Aedes aegypti: 6 positive properties, but only 4 containers…" appears and the indices
   disappear.
3. Same as 1, with *Ae. albopictus* 0 properties and 2 containers: the message "Aedes albopictus:
   there are 2 containers, but no positive property." appears.
4. 340 inspected for 330 scheduled: loss empty.
5. 400 properties (100%): 400 scheduled.

## F-LIA-004 — LIA review and submission

- The review (Review screen, F-JOR-009) shows for the LIA: type and percentage, scheduled and
  inspected properties, IIP and IB of both species, ITR and the municipality risk. It does not show
  strata by risk. The Delivery has the **"Download .lia file"** button ([files](arquivos-svs.md)
  F-ARQ-004).
- **Submission:** same contract as today ([submissions API](api-envios.md)), with `tipo: "LIA"` and
  `classificacoes_estrato_iip_aegypti: []`. **No new field:** the municipality risk is derived
  from `iip_aegypti` (RN-IND-006) by whoever needs it, and the map is already colored by IIP
  (ADR-0013). The backend does not change: `prepararResumo` reads IIP, IB and breeding sites as
  today and, with no classifications, does not store `aegypti_baixo/medio/alto`.
- **Submission by type:** the app stores the type it submitted with (`enviadoComoTipo`, next to
  `enviadoEm`). Delivery by submission only counts if that type is the current one. If the type
  changes after a submission, the Delivery says "Submitted as LIRAa on 11/28; submit again as LIA"
  (the old record stays on the server; the organization owner or manager can delete it, F-API-003).

**Acceptance criterion:** submitting the survey of criterion 1 of F-LIA-003 sends `tipo: "LIA"`,
`iip_aegypti: 2`, `ib_aegypti: 3`, empty classifications and the breeding sites A1 to E with the
quantities.

## F-LIA-005 — LIA surveys done with one stratum

LIA surveys from before this version have the field data in `execucoes`, linked to a stratum. When
opening the consolidated report of a LIA that does not yet have its own consolidated report:

- if there is **exactly one** execution with field data, the form opens **filled in** with that
  data (a copy on screen; nothing is stored until the user saves);
- if there are **two or more**, the form opens empty with the note "There is field data in 2 strata
  from a previous version. It is kept; enter the municipality summary.";
- the old strata and executions remain stored (F-LIA-002).

An old LIA already submitted stays submitted until the user changes something; if resubmitted, the
new record goes without strata classifications.

**Acceptance criterion:** a LIA with one stratum and field data opens the consolidated report filled
in; leaving without changing anything does not store `consolidadoLIA`.

## Data and where each thing lives

- **Survey (app):** `consolidadoLIA?: DadosCampo` (the calculator type, the same fields as the
  form), separate from `estratos` and `execucoes`; `enviadoComoTipo?: 'LIRAa' | 'LIA'`.
- **Reading by the current type:** a single function, `dadosDoTipoAtual(levantamento)`, returns
  strata and executions (LIRAa) or the LIA consolidated report, already with the rule of F-LIA-005.
  Journey, screens, review and submission read only through it.
- **Calculator 0.0.6** (ADR-0004):

  ```ts
  export type RiscoIIP = "Baixo" | "Médio" | "Alto";
  export const classificarRiscoIIP = (iip: number | null): RiscoIIP | null;
  // arredonda antes de comparar (RN-GER-002): < 1,0 Baixo; < 4,0 Médio; senão Alto; null → null

  export interface IndicesLIA {
      imoveisProgramados: number; iipAegypti: number; ibAegypti: number;
      iipAlbopictus: number; ibAlbopictus: number; percentualPerda: number | null;
      percentuaisPositivos: { tbAegypti: number; outrosAegypti: number; tbAlbopictus: number; outrosAlbopictus: number };
      criadourosAegypti: CriadouroLevantamento[]; risco: RiscoIIP | null;
  }
  export const calcularIndicesLIA = (dados: DadosCampo, quantidadeImoveis: number):
      { indices: IndicesLIA | null; criticas: string[] };   // indices null quando há crítica

  // em LevantamentoResumo:
  gerarLevantamentoResumoLIA(dados: DadosCampo): LevantamentoResumo;  // classificações vazias
  ```

  - Reuses `calcularIIP`, `calcularIB`, `calcularPercentualCriadouroLevantamento`,
    `calcularAmostraLIA` and `criticarDadosCampo`.
  - `classificarEstratosSegundoIIP` and `ResumoIndicesComponent` now use `classificarRiscoIIP`
    (today the ranges are written in both places).
  - `RelatorioIndice.calcularPercentualPerda` now follows RN-IND-004 (empty when
    inspected ≥ scheduled), for both types.
- **In the LIA, the summary is never built from `execucoes`**: the consolidated report stores
  `gerarLevantamentoResumoLIA(consolidadoLIA)`.
- **Backend:** no change.

## Alternatives considered

| Alternative | Decision | Reason |
|---|---|---|
| An implicit stratum (reserved number) reusing `Execucao` | No | The stratum sample follows RN-AMO-001, not RN-TIPO-002; the stratum enters the classification by risk; and it collides with the strata stored on a type change |
| New field `risco_aegypti` in the submission | No | The risk comes from the IIP (RN-IND-006); it would be a second source, missing from old submissions, and would require changing backend, schema and OpenAPI |
| Confirm the type change | No | Nothing is deleted; the note in the registration informs without interrupting |
| Migrate by storing on open | No | It competes with other writes and runs again if the user clears the consolidated report; the on-screen copy stores nothing |
| Automatic saving in the consolidated report | No, in this delivery | The LIRAa does not have it either; if it comes, it comes for both types |

## Risks

- **Data hidden after a type change:** the registration note says what was kept.
- **Old record on the server after changing type:** the Delivery warns and the organization owner or
  manager can delete it.
- **Old consolidated report that passed the combined check and fails the per-species one:** the old
  LIA may go back to "Needs attention". This is the correct behavior (RN-CON-003); the message says
  what to check.

## Out of scope

- Strata statistics (RN-IND-008).
- Showing the municipality risk on the organization's submissions panel.

## Implementation plan (completed on 2026-11-30)

1. **Calculator 0.0.6:** `classificarRiscoIIP`, `calcularIndicesLIA`, `gerarLevantamentoResumoLIA`,
   loss of RN-IND-004, with the criteria of F-LIA-003 as tests. Update the
   [calculator status](../dominio/situacao-calculadora.md) (RN-TIPO-002, RN-IND-004, RN-IND-005).
   Publish with the user's authorization and bump the dependency in the app.
2. **App, data:** `consolidadoLIA`, `enviadoComoTipo` and `dadosDoTipoAtual`; the registration stops
   rewriting the strata (prerequisite of F-LIA-002).
3. **App, journey:** `calcularJornada` by type and by step name; registration and consolidated
   report navigation; route guard for plan and draw.
4. **App, registration:** sample text and stored-data notes.
5. **App, consolidated report:** LIA mode of the registrar screen and of `ResumoIndicesComponent`;
   F-LIA-005.
6. **App, review and submission:** LIA summary, `.lia` button, submission as LIA.
7. Update [journey](jornada.md): F-JOR-001 to F-JOR-005 (steps by type, "6 steps" only in the
   LIRAa), F-JOR-007 (submission by type) and the out-of-scope note; this spec to "Implemented".
