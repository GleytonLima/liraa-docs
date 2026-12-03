# Feature: files for surveillance (.lira and .lia)

- **Status:** Implemented (2026-11-28) in calculator 0.0.5, published on npm on 2026-11-30, and in
  `liraa-app`. The comparison with the official program is still missing (open questions).
- **Basis:** [experience decisions](../../ux/decisoes-de-experiencia.md#decisões-por-tela) (Delivery: the file is "the
  mandatory delivery", submission to the server is optional); [journey](jornada.md) F-JOR-001, F-JOR-002
  and F-JOR-007; [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (rules in the
  library); [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (official
  program as reference); [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md)
  ("the `.lira`/`.lia` file stays identical to the official one");
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC and PWA as main target);
  [study of the official system](../../sistema-oficial/sistema-liraa-lia-desktop.md).
- **Domain rules:** RN-GER-001 to RN-GER-003, RN-IND-003, RN-IND-006, RN-IND-007,
  RN-ARQ-001 to RN-ARQ-005.
- **After this one:** [LIA flow](fluxo-lia.md), which uses the `.lia` generator defined here.

## Context

The official program ("LIRAa-LIA Municípios", in Delphi) writes, at the end of the survey, a text
file with the municipality's indices: `.lira` in LIRAa ("Arquivo para a SVS" screen, `TFormSVS`) and
`.lia` in LIA (`TFormLIA`). The municipality delivers this file to state surveillance, which passes it on to
the Health Surveillance Secretariat (SVS). Replacing the official program depends on generating this file
exactly like it does.

The app generates both in the Delivery step (F-ARQ-004).

**Real reference:** `liraa-backend-serverless/docs/Alvarães-AM.lira`, written by the official
program: 32 lines ending in `0D 0A`, no BOM, `ã` = `0xE3`, lines 1 and 2 `1` and `30`, period
"Um periodo de 2022" on line 27, IBGE `130002` on line 28, lines 31 and 32 empty. The values of
lines 5 to 26, 29 and 30 are test integers (1 to 24), unrelated to each other.

## F-ARQ-001 — Content of the `.lira`

The LIRAa file has the 32 lines of RN-ARQ-001, calculated from the **survey summary**
(the same one submitted to the server), so that file and submission never diverge:

| Line | Content | Source |
|---|---|---|
| 1 / 2 | `1` / `30` | constants |
| 3 / 4 | municipality name (as in registration) / UF | registration |
| 5 / 6 | IIP / IB of *Ae. aegypti* for the municipality | RN-IND-007 (ratio of sums) |
| 7 / 8 | low-risk strata: count / % | RN-IND-006, RN-IND-007 |
| 9 / 10 | medium-risk strata: count / % | same |
| 11 / 12 | high-risk strata: count / % | same |
| 13 to 26 | A1, A2, B, C, D1, D2, E: count and ITR, alternating, in that order | RN-IND-003, sums of all strata |
| 27 | period | F-ARQ-003 |
| 28 | 6-digit IBGE code | RN-ARQ-005 |
| 29 / 30 | IIP / IB of *Ae. albopictus* for the municipality | RN-IND-007 |
| 31 / 32 | empty | |

- **% of strata by range (lines 8, 10 and 12) with 2 decimal places**, like the official program
  (`Format('%1f')`). The app shows 1 decimal place on screens (RN-IND-007), but the file follows the official one
  (ADR-0010). E.g.: 1 of 3 strata → `33,33` in the file and "33.3%" on screen.
- The % is over **all strata** of the survey, including those without IIP (RN-GER-003), as in
  `classificarEstratosSegundoIIP`.

**Acceptance criteria:**

1. For a survey of Alvarães – AM (IBGE `1300029` in registration), lines 1 to 4, 28, 31 and 32
   are, byte for byte, equal to those of the real `Alvarães-AM.lira`.
2. 3 strata with IIP 0.5, 2.0 and 4.2: lines 7 to 12 = `1`, `33,33`, `1`, `33,33`, `1`, `33,33`.
3. Municipality containers A1 0, A2 3, B 4, C 0, D1 0, D2 2, E 0: lines 13 to 26 =
   `0`, `0`, `3`, `33,3`, `4`, `44,4`, `0`, `0`, `0`, `0`, `2`, `22,2`, `0`, `0`.

## F-ARQ-002 — Content of the `.lia`

The `.lia` generator is ready in this delivery, but the button only appears with the [LIA flow](fluxo-lia.md).
Layout of RN-ARQ-004, with the municipality's indices in LIA:

| Line | Content |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | municipality / UF |
| 5 / 6 | IIP / IB of *Ae. aegypti* |
| 7 to 20 | A1, A2, B, C, D1, D2, E: count and ITR, alternating |
| 21 / 22 | period / 6-digit IBGE code |
| 23 / 24 | IIP / IB of *Ae. albopictus* |
| 25 to 32 | empty |

**Acceptance criterion:** with IIP 2.0, IB 3.0, the containers of criterion 3 of F-ARQ-001, no
*Ae. albopictus*, from 02/11/2026 to 06/11/2026 in Alvarães – AM, the file is:

```
1 · 30 · Alvarães · AM · 2 · 3 · 0 · 0 · 3 · 33,3 · 4 · 44,4 · 0 · 0 · 0 · 0 · 2 · 22,2 · 0 · 0 ·
02/11/2026 a 06/11/2026 · 130002 · 0 · 0 · (8 linhas vazias)
```

(one value per line; `·` separates the lines only in this text). There is no official reference `.lia`:
this file is assembled by hand from RN-ARQ-004 and is marked as *probable* until the
comparison with the official program.

## F-ARQ-003 — Format of both files

- **Windows-1252 encoding**, no BOM; **CRLF** after each of the 32 lines, including the
  empty ones (RN-ARQ-002). The conversion uses its own table, with no dependency: U+0000 to U+007F and
  U+00A0 to U+00FF become the same byte; the 27 characters in the Windows-1252 `0x80`–`0x9F` range (e.g.
  `€` → `0x80`, `–` → `0x96`) use the fixed table; anything else becomes `?` (`0x3F`). The 5,569 names in
  `estados.json` fit in Windows-1252 (check in the test).
- **Numbers**, all through a single formatter (`formatarNumeroSVS`):
  - rounds with `customRound` (RN-GER-001): 1 decimal place for indices and ITR, 2 decimal places for the % of
    strata by range (F-ARQ-001), 0 decimal places for counts;
  - **comma** as the decimal separator;
  - **no trailing zeros**: `2,0` → `2`, `33,30` → `33,3`.

  *Probable:* the program stores the indices as `%.1f` text in Access Double fields and writes the
  file from those fields, which gives the `FloatToStr` form (`2`, `33,3`). The comma comes from the
  Windows separator in Portuguese. See the open questions.
- **Period (line 27 of the `.lira`, 21 of the `.lia`):** in the official program it is a free-text field in
  registration. The app does not have this field and fills it with `dd/mm/aaaa a dd/mm/aaaa`, from the start and
  end (`formatarDataDDMMYYY`). It is a different value, not a different format.
- **6-digit IBGE code** (RN-ARQ-005): the app stores 7 (with the check digit); the file
  uses `Math.trunc(municipioIBGE / 10)` when there are 7 digits (`1300029` → `130002`).
- **Name:** `<Município>-<UF>.lira` or `.lia`, with the name as in registration, accents included
  (RN-ARQ-003): `Alvarães-AM.lira`.

**Acceptance criteria:**

1. The file has 32 lines and exactly 32 `0D 0A` sequences, and does not start with `EF BB BF`.
2. "Alvarães" comes out as `41 6C 76 61 72 E3 65 73`; `–` comes out as `96`; `Ł` comes out as `3F`.
3. `formatarNumeroSVS`: 2 → `2`; 2.0 → `2`; 33.3 → `33,3`; 100 → `100`; 0 → `0`; 33.333 with 2
   decimal places → `33,33`; 1.05 with 1 decimal place → `1,1` (tie-break of RN-GER-001).

## F-ARQ-004 — Downloading the file and completing the delivery

- **Where:** on the Delivery screen ([journey](jornada.md) F-JOR-009; previously, the submission modal), the
  **"Download .lira file"** button (in LIA, **"Download
  .lia file"**), before **"Submit to server"**. Help text: "File in the official
  program format, to deliver to state surveillance. No internet needed."
- **Preview:** below the button, **"View file content"** opens the 32 numbered lines (section 5.7
  of the experience plan). It also serves to compare with the official program.
- **When it becomes available:** registration completed and consolidated report completed (F-JOR-002). Otherwise, the button
  is disabled with the reason beside it: "Complete the consolidated report to generate the file".
- **How it downloads** (PC and PWA, ADR-0011): a single app service, `salvarArquivo(bytes, nome, tipo)`,
  also used by the draw PDFs. It downloads through a `Blob` and a download link; when the browser
  supports sharing files (`navigator.canShare({ files })`, common on phones), it also shows
  **"Share file"** (WhatsApp, email). On Android (TWA of the site, ADR-0017) the same
  browser path applies.
- **Record:** on download, the app stores `arquivoSVS: { geradoEm, linhas }` in the survey.
- **Delivery completed** (changes F-JOR-002) when **the file was generated with the current data**
  (the stored `linhas` are equal to the ones generated now) **or** the survey was submitted to the server
  (F-JOR-007). If the data changes after the download, the delivery shows "File out of date:
  download it again" and goes back to "In progress".
- The step detail shows what happened: "File generated on 28/11 · Submitted on 28/11", or only one
  of the two.

**Acceptance criteria:**

1. With the consolidated report having validation errors, the button is disabled and shows the reason.
2. Downloading the file completes the Delivery without submitting to the server; changing a number in the consolidated report afterwards
   makes the Delivery go back to "In progress" with the outdated notice.
3. The preview shows 32 numbered lines, equal to those of the downloaded file.

## Where each thing lives

**Calculator 0.0.5** (ADR-0004). The functions receive the **serialized summary** (the output of
`LevantamentoResumo.serialize()`, the same object as the submission), so that file and submission start from the
same numbers:

```ts
export type ResumoSVS = ReturnType<LevantamentoResumo["serialize"]>;
export const gerarLinhasArquivoLira = (resumo: ResumoSVS): string[];   // 32 linhas, sem CRLF
export const gerarLinhasArquivoLia = (resumo: ResumoSVS): string[];    // 32 linhas, sem CRLF
export const codificarArquivoSVS = (linhas: string[]): Uint8Array;     // Windows-1252 + CRLF
export const nomeArquivoSVS = (resumo: ResumoSVS): string;              // "Alvarães-AM.lira" ou ".lia", pelo tipo
export const formatarNumeroSVS = (valor: number | null, casas: 0 | 1 | 2): string;
export const codigoIBGESeisDigitos = (codigo: number): number;
```

- The ITR is recalculated from the counts with `calcularPercentualCriadouroLevantamento`, in the order
  A1, A2, B, C, D1, D2, E (the summary does not guarantee the order).
- The % by range comes from `classificacoes_estrato_iip_aegypti[].percentual`, which the summary already carries
  unrounded; the generator rounds to 2 decimal places. That is why the summary **keeps** carrying the %
  unrounded: the 1 decimal place of RN-IND-007 is applied only for display.
- A null index (RN-GER-003) is written as `0`, like the municipal index.
- Period: `formatarDataDDMMYYY` on start and end.

**App:** button and preview in the Delivery, `salvarArquivo` (`salvar-arquivo.ts`), `arquivoSVS` in the
survey and Delivery status in `calcularJornada`.

## Alternatives considered

| Alternative | Decision | Reason |
|---|---|---|
| % by range with 1 decimal place in the file, as on the screens | No | ADR-0010: the file follows the official one; deviating would require a new ADR |
| Generate the file in the backend | No | Delivery cannot depend on login or internet (section 5.7) |
| Generate from the saved survey, not from the summary | No | Two sources of numbers for the file and the submission |
| Add a free-text period field in registration, like the official one | Not for now | One more field for the user; the date range answers the same question. Revisit if the SVS rejects it |
| Delivery only through submission to the server | No | Contradicts section 5.7: a municipality that only delivers the file would never complete |

## Open questions

All are resolved the same way: generate the same survey in the official program (Windows in
Portuguese) and in the app and compare the bytes. Owner: the TCC author, before marking the spec as
Implemented.

1. Decimal comma and absence of trailing zeros (`2` or `2,0`).
2. % by range with 2 decimal places (`33,33`) and the form of 100% and 0%.
3. Whether the state surveillance import accepts the period as a date range.
4. Whether the real `.lia` has the RN-ARQ-004 layout.

If any answer diverges, only `formatarNumeroSVS` or the generator change; nothing else does.

## Out of scope

- The LIA flow (journey without strata, municipality consolidated report): [LIA flow](fluxo-lia.md).
- Generating the file from submissions in the admin dashboard.
- Reading (importing) `.lira` and `.lia` files.
- Sending the file directly to the SVS (there is no public service for that).

## Pending

Compare with the official program (open questions) and adjust `formatarNumeroSVS` if needed.
