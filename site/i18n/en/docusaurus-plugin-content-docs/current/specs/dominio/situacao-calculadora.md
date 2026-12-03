# Calculator status against the rules

Comparison, made on 2026-11-28, between [regras-negocio.md](regras-negocio.md) and
`liraa-calculadora-typescript` version 0.0.3 (commit from 2023-04-28). It serves as a backlog to
align the implementation with the specs. Update this table when a divergence is resolved.

**Update (2026-11-28):** version **0.0.4**, published on npm and used by `liraa-app`,
resolves RN-GER-003, RN-TIPO-002, RN-CON-001 to 003, RN-AMO-003, RN-AMO-008 and RN-SOR-001 to 005.

**Update (2026-11-28):** version **0.0.5** (published on npm on 2026-11-30) generates the `.lira`
and `.lia` files (RN-ARQ-001 to 005, `arquivos-svs.ts`).

**Update (2026-11-30):** version **0.0.6** (published on npm on 2026-11-30) brings the LIA flow
(`lia.ts`: `calcularIndicesLIA`; `LevantamentoResumo.gerarLevantamentoResumoLIA`), the risk by IIP
in a single function (`classificarRiscoIIP`) and the loss of RN-IND-004.

**Update (2026-12-01):** version **0.0.7** translates checks, warnings and the indices PDF
(pt/es/en, ADR-0015); no rule changes status. The `arquivo:linha` references below are from
version 0.0.3 and serve as a hint; search by the function name.

Legend: ✅ compliant · ⚠️ diverges · ❌ not implemented.

## Divergences that change results

| Rule | Status | What the calculator does | Where |
|---|---|---|---|
| RN-GER-001 | ⚠️ *probable* | `Math.round` on binary floating point may get `x,5` cases wrong (e.g., `1,005`). | `functions.ts:71-74` |

## Compliant

| Rule | Where |
|---|---|
| RN-GER-003 | `functions.ts` (`calcularIIP`, `calcularIB`, `classificarEstratosSegundoIIP`), `models.ts` (`Execucao.calcularIIP`) — version 0.0.4 |
| RN-CON-001 to RN-CON-003 | `critica.ts` (`criticarDadosCampo`) — version 0.0.4 |
| RN-AMO-003 | `calcularEstimativaImoveisPorQuarteirao` (ceiling), `Estrato.quantidadeQuarteiroes` typed — 0.0.4 |
| RN-SOR-001 | `calcularQuarteiraoInicial` (uniform integer, ADR-0010) — 0.0.4 |
| RN-SOR-003, RN-SOR-004 | `calcularBairrosAmostra` (continuous, truncated, includes = Q, "Do not survey") — 0.0.4 |
| RN-SOR-005, RN-AMO-008 | `conferirEstrato`, `alertasComposicaoEstrato` — 0.0.4 |
| RN-IND-007 (% per range) | The summary carries the unrounded %; the app shows 1 decimal place and the `.lira` stores 2 places, like the official program (ADR-0010) — 0.0.5 |
| RN-ARQ-001 to RN-ARQ-005 | `arquivos-svs.ts` (`gerarLinhasArquivoLira`, `gerarLinhasArquivoLia`, `codificarArquivoSVS`, `nomeArquivoSVS`, `formatarNumeroSVS`, `codigoIBGESeisDigitos`) — 0.0.5 |
| RN-TIPO-002 | `calcularAmostraLIA` (0.0.4); `calcularIndicesLIA` and `gerarLevantamentoResumoLIA`, with no strata (LIA flow) — 0.0.6 |
| RN-IND-004 | `RelatorioIndice.calcularPercentualPerda`: empty (null) when inspected ≥ scheduled, for both types — 0.0.6 |
| RN-IND-005 (LIA) | `calcularIndicesLIA` (`percentuaisPositivos`) — 0.0.6 |
| RN-TIPO-001 | `functions.ts:101-110` |
| RN-AMO-001, RN-AMO-002 | `functions.ts:151-156`, `181-190` |
| RN-AMO-004 to RN-AMO-006 | `functions.ts:181-190`, `198-201`, `222-225` |
| RN-IND-001, RN-IND-002 | `functions.ts:22-32` |
| RN-IND-003 | `functions.ts:81-92` |
| RN-IND-006 | `classificarRiscoIIP` (rounds before comparing, RN-GER-002), used by `classificarEstratosSegundoIIP` and by the municipality risk in the LIA — 0.0.6 |
| RN-IND-007 (municipal IIP and IB) | `models.ts:718-730` |

## Not implemented

| Rule | Note |
|---|---|
| RN-SOR-002 | Question about the number of neighborhoods: replaced by the editable list of neighborhoods (Phase 2) |
| RN-IND-005 (LIRAa) | % of positive properties by type. The PDF prints absolute counts under the "(%)" header (`models.ts:822-825`). In the LIA it is already implemented (0.0.6). |
| RN-IND-008 | Strata statistics |
| RN-NEC-001 to RN-NEC-003 | Needs planning (outside the scope of the TCC) |

## Other

- The comment on `calcularQuantidadeQuarteiroesComposicaoAmostra` says 20% below 8,100 and
  50% above; the code does the opposite, which is correct (`functions.ts:174-175`).
