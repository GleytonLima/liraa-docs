# Study of the official Sistema LIRAa/LIA

**Static** analysis of the official program, done on 2026-11-28 to serve as the reference for the
LIRAa App's rules ([ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md)). The program
**was not run**. The resulting rules are in
[specs/dominio/regras-negocio.md](../specs/dominio/regras-negocio.md).

## Analyzed version

| Item | Value |
|---|---|
| Package | "LIRAa-LIA Municípios", distributed by SES-MG at <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/> |
| Downloaded file | zip of 7,972,091 bytes, SHA-256 `89f01c6e96497fcf56a76824e626b0950e96a34654027374ed2f95869fdbf7ce` |
| File date | 2020-12-02 |
| Contents | `LIRAa-LIA-Municipios-SETUP.exe`, `LIRAaMunicipios.mdb`, `LIRAaMunicipios.xlsx` |

The executable and the database are **not** versioned in this repository.

## Program architecture

- **Installer:** Clickteam Install Creator. The payload is three bzip2 streams:
  1. installer metadata;
  2. the program, a 50 MB, 32-bit **Delphi (VCL)** executable;
  3. the **Access (Jet 4)** database `LIRAa-LIA-Municipios.mdb`, a newer version than the loose
     `.mdb` in the zip.
- **Data access:** ADO, `Provider=Microsoft.Jet.OLEDB.4.0`. Each screen uses `TADOTable`/`TADOQuery`.
- **Screens (forms):** `TFormPrincipal`, `TFormCadastro`, `TFormDadosGerais` (sampling plan,
  block definition, needs and LIRAa consolidated report), `TFormLIA`, `TFormSVS`
  (file generation), `TFormEstatistica`, `TFormGraficos`, `TFormCalcNecessidades`,
  `TFormVisualizarBairros`, plus report screens (Rave Reports).

### Database tables

| Table | Use |
|---|---|
| `Cadastro` | IBGE code, municipality, UF, total properties, period (free text), year |
| `PlanoAmostral` | Per stratum: properties, sample size, blocks, estimate of properties/block, sample blocks, % sampled, interval, starting block |
| `DefinicaoQuart` | Per neighborhood: stratum, item, neighborhood, blocks, note, total drawn, blocks to work |
| `Consolidado` / `TotaisDoConsolidado` | LIRAa field entry per stratum and sums |
| `Indices` / `PercentuaisCriadouros` | Indices per stratum and municipal % of breeding sites |
| `LIAConsolidado` / `LIAIndices` | Equivalents for LIA (no stratum) |
| `SVS` | Exactly the columns of the `.lira` file |
| `Necessidades` | Resource planning |
| `EstadosDoBrasil` / `MunicípiosDoBrasil` | 27 UFs and 5,569 municipalities with IBGE code |

The indices are stored as formatted text (`Format('%.1f')`) in Double fields: **every index
is rounded to 1 decimal place in the database**, and the subsequent comparisons (risk, SQL filters)
use the rounded value.

## Method

1. Extraction of the bzip2 streams from the installer.
2. Reading the `.mdb` with `access-parser` (Python).
3. Conversion of the forms (`RCDATA` resources in the binary `TPF0` format) to text.
4. Locating the events through the Delphi *method tables* (name → address) and the fields through
   the RTTI *field table* (offset → component).
5. Disassembly of the routines with `capstone`, annotating strings, `extended` constants and RTL
   calls (`Format`, `StrToInt`, `StrToFloat`, `Random`, `Randomize`, `Int`, `InputBox`,
   `ShowMessage`).

The tools were throwaway scripts. To repeat the analysis on a new version of the program, the
steps above are enough.

## Analyzed routines

| Routine (event) | Address | Rules |
|---|---|---|
| `TFormCadastro.DBEditTotalImvMunExit` | `0x6d4368` | RN-TIPO-001, RN-TIPO-002 |
| `TFormDadosGerais.DBEditNumImvEstratoExit` | `0x6c5d10` | RN-AMO-001 |
| `TFormDadosGerais.DBEditNumQuartEstratoExit` | `0x6c5ef0` | RN-AMO-002 to RN-AMO-006, RN-SOR-001, RN-SOR-002 |
| `TFormDadosGerais.DBEditQuartInicialChange` | `0x6c6bd8` | RN-SOR-003 |
| `TFormDadosGerais.SpBtnCalculoQuartClick` | `0x6c6f38` | RN-SOR-003 to RN-SOR-005 |
| `TFormDadosGerais.SpBtnPlanAmostralNovoClick` | `0x6c8ba0` | RN-AMO-007 |
| `TFormDadosGerais.SpBtnCalculoConsolidadoClick` | `0x6c95c4` | RN-CON-001, RN-CON-002, RN-IND-001 to RN-IND-005 |
| `TFormDadosGerais.SpeedButton29Click` ("Gerar dados para SVS") | `0x6cdb90` | RN-IND-006, RN-IND-007, RN-ARQ-001 |
| `TFormDadosGerais.SpeedButton26Click` (Statistics) | `0x6cb274` | RN-IND-008 |
| `TFormSVS.SpeedButton1Click` | `0x6c11a4` | RN-ARQ-001 to RN-ARQ-003 |
| `TFormLIA.Button4Click` ("Calcular") | `0x6d18d4` | RN-CON-003, RN-IND-001 to RN-IND-005 |
| `TFormLIA.TabSheet2Show` | `0x6d39e8` | RN-IND-006 |
| `TFormLIA.Button7Click` | `0x6d2f80` | RN-ARQ-004 |
| `TFormCalcNecessidades` (calculation events) | — | RN-NEC-001 to RN-NEC-003 |

### Identified RTL routines

| Address | Routine |
|---|---|
| `0x520844` / `0x5208d8` | `TControl.GetText` / `SetText` |
| `0x41f964` / `0x422070` | `StrToInt` / `StrToFloat` |
| `0x420c24` | `Format` |
| `0x421e1c` | `FloatToStr` |
| `0x404abc` / `0x404ae4` | `Randomize` / `Random(n)` (LCG, multiplier `0x08088405`) |
| `0x404b58` | `Int` (truncation) |
| `0x404bf4` / `0x404bb4` | `Ln` / `Exp` |
| `0x4f0524` / `0x4efc04` | `InputBox` / `ShowMessage` |

## Rules refined since the 2024 version

In 2024 the rules were deduced by observing the program's screens. With the code analysis, four
of them became more precise:

| Rule | How it was deduced in 2024 | How the program does it |
|---|---|---|
| First two lines of the `.lira` | Identifier and number of lines in the file | `ColCount` (always `1`) and `RowCount` (always `30`) of the grid used to build the file |
| Block draw | Restarts in each neighborhood | **Continuous across the neighborhoods** of the same stratum |
| Properties per block | Rounded to the nearest integer | **Rounded up** |
| Starting block | Decimal number | **Integer** between 1 and the sampling interval |

## Official program behaviors that look like bugs

Decided in [ADR-0010](../adr/0010-desvios-intencionais-do-sistema-oficial.md): the app does not
reproduce them, except the neighborhood recalculation (*probable*), still without a decision. See
also [ADR-0009](../adr/0009-sistema-oficial-como-oraculo-das-regras.md).

| Behavior | Where |
|---|---|
| A neighborhood with "Não levantar" (Do not survey) does not pass on the draw start, and the next neighborhood reuses the same start | `SpBtnCalculoQuartClick` |
| Recalculating an already filled-in neighborhood does not truncate the positions nor update the next neighborhood's start (*probable*) | `0x6c740a` |
| Starting block `Random(k) + Random(2)` is not uniform | `DBEditNumQuartEstratoExit` |
| Percentage of strata per range formatted with `'%1f'` (2 decimals), probable typo of `'%.1f'` | `SpeedButton29Click` |
| LIA loss without protection: negative if inspected > scheduled, division by zero if scheduled = 0 | `TFormLIA.Button4Click` |
| Laboratory technicians divide by "days" twice (*probable*) | `TFormCalcNecessidades` |
| The stratum validation only warns when the total drawn exceeds the planned one, never when it falls below | `SpBtnCalculoQuartClick` |
