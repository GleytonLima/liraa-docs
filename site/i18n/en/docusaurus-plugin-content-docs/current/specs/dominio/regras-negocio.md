# LIRAa and LIA business rules

Source of truth for the LIRAa App calculation rules. ID conventions and traceability in
[specs/README.md](../README.md).

**Sources:**

- **MS-2013** — LIRAa Manual, Brazilian Ministry of Health, 2013.
- **MS-2025** — National Guidelines for the Prevention and Control of Urban Arboviruses, 2025.
- **CEVS-RS** — *LIRAa/LIA frequently asked questions* and *Instructions for using the Sistema LIRAa/LIA*.
- **SIS** — official Sistema LIRAa/LIA, version of 2020-12-02, through the study of the program
  ([evidence](../../sistema-oficial/sistema-liraa-lia-desktop.md)). When the manual is silent,
  **SIS** is the reference ([ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md)).

**Certainty:** *confirmed* = read in the code or standard; *probable* = inferred.

**Deviations from the official program:** where the LIRAa App behaves differently from the official
program, the rule says so in an **Observation/Note** and the deviation is listed in
[ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md).

**Notation:** `round(x, d)` is the decimal rounding to `d` places used by Delphi's `Format('%.{d}f')`
(see RN-GER-001). `N` = properties, `Q` = blocks.

---

## GER — General rules

### RN-GER-001 — Rounding

Displayed and stored values are rounded with `round(x, d)`, half away from zero.
Indices and percentages use 1 decimal place; property and block counts use 0 places.

- **Source:** SIS (use of `Format('%.0f')` and `Format('%.1f')`). **Certainty:** confirmed for the
  decimal places; *probable* for the tie-breaking criterion (half away from zero), to be validated
  with `x,5` cases.

### RN-GER-002 — Indices rounded before comparing

Every comparison with an index (risk ranges, filters) uses the index **already rounded** to 1 place.

- **Source:** SIS (indices stored as `%.1f` text and read back). **Certainty:** confirmed.

### RN-GER-003 — Zero denominator

When the denominator of an index is zero, the index **per stratum** is empty (null) and the
**municipal** index is `0`. Never display `Infinity` or `NaN`.

- **Source:** SIS. **Certainty:** confirmed (LIRAa); in the LIA the official program does not guard
  every case, and the rule applies to the LIA as well.

---

## TIPO — LIRAa or LIA

### RN-TIPO-001 — Choice of survey type

The type is decided by the municipality's total number of properties entered in the registration:

| Total properties | Type |
|---|---|
| `N >= 2000` | LIRAa |
| `N < 2000` | LIA |

Messages: "The LIRAa must be carried out" or "The LIA must be done, surveying X% of the properties".

- **Source:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certainty:** confirmed.
- **Examples:** 1999 → LIA; 2000 → LIRAa.

### RN-TIPO-002 — LIA sample

In the LIA there are no strata, neighborhoods or draw. The sample is a fraction of the properties,
spread across the whole urban territory:

| Total properties | % inspected | Practical rule | Scheduled properties |
|---|---|---|---|
| `N <= 400` | 100% | inspect all | `N` |
| `400 < N <= 1500` | 33% | do one, skip two | `round(N × 33 / 100, 0)` |
| `1500 < N < 2000` | 20% | do one, skip four | `round(N × 20 / 100, 0)` |

- **Source:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certainty:** confirmed.
- **Examples:** 400 → 400; 1000 → 330; 1600 → 320.

---

## AMO — LIRAa sampling plan (per stratum)

### RN-AMO-001 — Sample size

```
n0 = N < 8100 ? 250 : 450
n  = round(n0 / (1 + n0 / N), 0)
```

where `N` is the number of properties in the stratum.

- **Source:** MS-2013 (finite population correction, n0 = 450), CEVS-RS and SIS (n0 = 250 below
  8,100). **Certainty:** confirmed.
- **Examples:** 500 → 167; 2000 → 222; 8099 → 243; 8100 → 426; 12000 → 434.

### RN-AMO-002 — Fraction of properties inspected in the block

In the drawn blocks, 50% of the properties are inspected if `N < 8100` (do one, skip one) and 20%
if `N >= 8100` (do one, skip four). The corresponding divisor is `d = 2` or `d = 5`.

- **Source:** MS-2013, CEVS-RS, SIS. **Certainty:** confirmed.

### RN-AMO-003 — Estimated properties per block

`Q` is the number of blocks in the stratum **typed by the user**.

```
B = ceil(round(N / Q, 2))
```

The rounding is always **up** (16.3 → 17; 16.0 → 16).

- **Source:** SIS (`DBEditNumQuartEstratoExit`). **Certainty:** confirmed.

### RN-AMO-004 — Blocks that will make up the sample

```
Qa = round(n / (B / d), 0)
```

- **Source:** MS-2013, SIS. **Certainty:** confirmed.
- **Example (MS-2013):** N = 9000, Q = 350 → n = 429, B = 26, Qa = round(429 / 5.2) = 83.

### RN-AMO-005 — Percentage of sampled blocks

`%Q = round(Qa × 100 / Q, 1)`.

- **Source:** SIS. **Certainty:** confirmed.

### RN-AMO-006 — Sampling interval

`IA = round(Q / Qa, 5)`.

- **Source:** MS-2013, SIS. **Certainty:** confirmed.
- **Example (MS-2013):** 350 / 83 = 4.21687.

### RN-AMO-007 — Strata and scheduled properties

Strata are numbered sequentially starting from 1. The scheduled properties of each stratum are
the sample size `n` (RN-AMO-001). The municipality's scheduled total is the sum of the strata.

- **Source:** SIS. **Certainty:** confirmed (numbering: *probable*).

### RN-AMO-008 — Recommended composition of strata

Strata should have between 8,100 and 12,000 properties (ideally ≈ 9,000). Isolated or remaining
areas may form strata of 2,000 to 8,100 properties. Strategic points are not counted. The official
program **does not validate** these limits; the LIRAa App should only **warn**.

- **Source:** MS-2013, CEVS-RS. **Certainty:** confirmed (standard); the warning is a LIRAa App
  decision.

---

## SOR — Draw of blocks (per stratum)

### RN-SOR-001 — Starting block

The starting block `IC` is an **integer** drawn between 1 and `round(IA, 0)`.

- **Source:** SIS (`IC = Random(round(IA)) + Random(2)`, with 0 becoming 1). **Certainty:** confirmed.
- **Observation:** MS-2013 speaks of a decimal random start between 0 and IA (e.g., 0.70). The
  official program uses an integer and a non-uniform distribution. The LIRAa App adopts a
  **uniform** integer in `[1, round(IA, 0)]`; deviation recorded in the study of the official system.

### RN-SOR-002 — Number of neighborhoods in the stratum

Before the draw, the user enters how many neighborhoods make up the stratum. The neighborhoods are
registered in order (item 1, 2, ...) with name and number of blocks.

- **Source:** SIS (question "Enter the number of neighborhoods to be counted in this stratum").
  **Certainty:** confirmed.

### RN-SOR-003 — Continuous systematic draw across neighborhoods

The blocks of each neighborhood are numbered starting from 1. The draw goes through the
neighborhoods in registration order, as if they were a single sequence, and the remainder of one
neighborhood becomes the start of the next:

```
inicio = IC
para cada bairro (na ordem), com Qb quarteirões:
    se inicio > Qb:
        bairro sem quarteirões sorteados  (ver RN-SOR-004)
        inicio = inicio − Qb              (LIRAa App; ver nota)
        continue
    sorteados = [inicio]
    cur = inicio
    repetir:
        cur = cur + IA
        se cur <= Qb: sorteados.append(trunc(cur))
    até cur > Qb
    inicio = round(cur − Qb, 0); se inicio == 0: inicio = 1
```

The positions are **truncated** (integer part) and the position equal to the number of blocks in
the neighborhood **is included**.

- **Source:** SIS (`SpBtnCalculoQuartClick`). **Certainty:** confirmed.
- **Example (TCC):** stratum with 30 blocks, Qa = 3, IA = 10, IC = 4.
  Neighborhood A (20): 4, 14 → remainder 24 − 20 = 4. Neighborhood B (10): 4.
- **Note:** when `inicio > Qb`, the official program does **not** subtract the neighborhood and the
  next neighborhood reuses the same start (behavior treated as a bug; see the study of the official
  system). The LIRAa App subtracts `Qb`, keeping the systematic sampling continuous.

### RN-SOR-004 — Neighborhood with no drawn block

A neighborhood with no drawn blocks gets the remark **"Do not survey"** and total 0. The others
get "Blocks to work" and the list of blocks.

- **Source:** SIS. **Certainty:** confirmed.

### RN-SOR-005 — Stratum check

After all neighborhoods are registered, the sum of the neighborhoods' blocks must equal `Q`
(RN-AMO-003) and the drawn total must be close to `Qa`. The LIRAa App warns in both directions
(above and below).

- **Source:** SIS (message "Total blocks to inspect in the stratum is different from the number of
  blocks that will make up the sample. Retype the neighborhoods with their correct numbers of
  blocks"; the program only warns when the total exceeds `Qa`). **Certainty:** confirmed; the
  warning for a lower total is a LIRAa App decision.

---

## CON — Consolidated report (field data)

### RN-CON-001 — Totals per stratum

```
ImoveisAegTotal = ImoveisAegTB + ImoveisAegOutros
ImoveisAlbTotal = ImoveisAlbTB + ImoveisAlbOutros
DepositosAegTotal = A1 + A2 + B + C + D1 + D2 + E
```

The total of containers with *Ae. albopictus* is typed (with no classification by type).

- **Source:** SIS. **Certainty:** confirmed.

### RN-CON-002 — LIRAa check (per stratum)

```
se (DepositosAegTotal + DepositosAlbTotal) >= (ImoveisAegTotal + ImoveisAlbTotal): "OK!"
senão: "Verifique!"
```

- **Source:** SIS (`SpBtnCalculoConsolidadoClick`). **Certainty:** confirmed.
- **Observation:** the LIRAa check adds up both species, while the LIA check (RN-CON-003) is per
  species. The LIRAa App applies **both checks** in the LIRAa: the combined one, like the official
  program, and the per-species one, as a warning.

### RN-CON-003 — LIA check (per species)

For each species (aegypti and albopictus):

```
se Imoveis == 0 e Depositos > 0: "Verifique!"
se Imoveis > 0 e Depositos < Imoveis: "Verifique!"
```

Otherwise, "OK!". With "Verifique!" (check), the indices are not calculated. All fields are
required.

- **Source:** SIS (`TFormLIA.Button4Click`). **Certainty:** confirmed.

---

## IND — Indices and risk

For a stratum (LIRAa) or for the municipality (LIA), with `Insp` = properties inspected and
`Prog` = scheduled properties. All with `round(x, 1)` and RN-GER-003.

### RN-IND-001 — Building Infestation Index (IIP)

`IIP = ImoveisTotal / Insp × 100`, for aegypti and for albopictus.

- **Source:** MS-2013, SIS. **Certainty:** confirmed.

### RN-IND-002 — Breteau Index (IB)

`IB = DepositosTotal / Insp × 100`, for aegypti and for albopictus.

- **Source:** MS-2013, SIS. **Certainty:** confirmed.

### RN-IND-003 — Container Type Index (ITR)

`ITR_X = Deposito_X / DepositosAegTotal × 100`, for X in A1, A2, B, C, D1, D2, E (aegypti only).
For the municipality (LIRAa), the percentage uses the sums of all strata.

- **Source:** MS-2013, SIS. **Certainty:** confirmed.

### RN-IND-004 — Loss in the sample

`Perda = (Prog − Insp) / Prog × 100`, and **empty** if `Insp >= Prog`.

- **Source:** SIS (LIRAa). **Certainty:** confirmed. In the LIA the official program does not guard
  the calculation (negative loss is possible); the LIRAa App applies the same rule as the LIRAa.

### RN-IND-005 — Percentages of positive properties by type

`%TB = ImoveisTB / Insp × 100` and `%Outros = ImoveisOutros / Insp × 100`, per species.

- **Source:** SIS. **Certainty:** confirmed.

### RN-IND-006 — Risk classification by IIP

On the rounded *Ae. aegypti* IIP (RN-GER-002):

| IIP | Risk |
|---|---|
| `<= 0,9` | Low |
| `1,0 a 3,9` | Medium |
| `>= 4,0` | High |

It applies to each stratum (LIRAa), to the municipality in the LIA and to the municipality on the
statistics screen.

- **Source:** SIS, MS-2013. **Certainty:** confirmed.

### RN-IND-007 — LIRAa municipal indices

The municipality's indices are **ratios of the sums**, not averages of the strata:

```
IIP_mun = Σ ImoveisAegTotal / Σ Insp × 100     (idem albopictus)
IB_mun  = Σ DepositosAegTotal / Σ Insp × 100   (idem albopictus)
```

Count of strata per risk range (RN-IND-006): `N_faixa` and
`%_faixa = N_faixa / total de estratos × 100`, with 1 decimal place.

- **Source:** SIS (`SpeedButton29Click`). **Certainty:** confirmed.
- **Observation:** the official program formats `%_faixa` with 2 decimal places due to a probable
  typo (`'%1f'`); the LIRAa App uses 1 place **on screens**. In the `.lira` file (RN-ARQ-001) the
  app keeps the 2 places, because the file follows the official program (ADR-0010).

### RN-IND-008 — Strata statistics

For the IIP and for the IB of the strata (aegypti), with `n` strata:

```
média    = Σx / n
variância = (Σx² − (Σx)² / n) / (n − 1)        (0 se n <= 1)
desvio   = sqrt(variância)                     (0 se variância <= 0)
CV       = desvio / média × 100                (0 se média = 0)
```

All with 1 decimal place. The municipality's risk uses the municipal IIP (RN-IND-007) and the
ranges of RN-IND-006.

- **Source:** SIS (`SpeedButton26Click` → `TFormEstatistica`). **Certainty:** confirmed.
- **Observation:** the program calculates the standard deviation from the **already rounded**
  variance; the LIRAa App uses the unrounded variance.

---

## ARQ — Files for the SVS

### RN-ARQ-001 — Layout of the `.lira` file (LIRAa)

Text file with **32 lines**, one value per line:

| Line | Contents |
|---|---|
| 1 | `1` (constant) |
| 2 | `30` (constant) |
| 3 | Municipality name |
| 4 | State (UF) |
| 5 | IIP aegypti (RN-IND-007) |
| 6 | IB aegypti (RN-IND-007) |
| 7 / 8 | Low-risk strata: count / % |
| 9 / 10 | Medium-risk strata: count / % |
| 11 / 12 | High-risk strata: count / % |
| 13–26 | Breeding sites A1, A2, B, C, D1, D2, E: count and % of each (RN-IND-003, municipal) |
| 27 | Execution period (registration text) |
| 28 | Municipality IBGE code |
| 29 | IIP albopictus |
| 30 | IB albopictus |
| 31–32 | empty |

- **Source:** SIS (`TFormSVS.SpeedButton1Click`), real example `Alvarães-AM.lira`. **Certainty:**
  confirmed.
- **Observation:** lines 1 and 2 are the number of columns and rows of the grid the program uses to
  build the file. In 2024, deduced from the screen, they were read as an identifier and a
  line count.

### RN-ARQ-002 — File encoding

Windows-1252 (ANSI), CRLF line breaks, no BOM. Decimal numbers with a **comma**.

- **Source:** real example (`ã` = `0xE3`, CRLF). **Certainty:** confirmed for encoding and line
  breaks; *probable* for the comma (the example only has integers and the program uses the
  Portuguese Windows separator).

### RN-ARQ-003 — File name

`<Município>-<UF>.lira` or `<Município>-<UF>.lia`, with the municipality name as in the
registration (e.g., `Alvarães-AM.lira`).

- **Source:** SIS, CEVS-RS. **Certainty:** confirmed.

### RN-ARQ-004 — Layout of the `.lia` file (LIA)

Same as `.lira` **without the 6 risk lines**:

| Line | Contents |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | Municipality / State (UF) |
| 5 / 6 | IIP / IB aegypti |
| 7–20 | Breeding sites A1…E: count and % (ITR) |
| 21 / 22 | Period / IBGE code |
| 23 / 24 | IIP / IB albopictus |
| 25–32 | empty |

- **Source:** SIS (`TFormLIA.Button7Click`). **Certainty:** confirmed.

### RN-ARQ-005 — IBGE code in the file

The municipality code goes with **6 digits**, without the check digit: with 7 digits,
`trunc(código / 10)` (e.g., `1300029` → `130002`).

- **Source:** real example `Alvarães-AM.lira` (`130002`) and the app's municipality registry
  (`1300029`). **Certainty:** confirmed for the example.

---

## NEC — Needs planning

Feature outside the scope of the TCC (2024), recorded for completeness.

Typed inputs (conventional values in parentheses, **not** fixed in the program): output of
properties per agent per day `R` (25), larva exams per hour per technician `EL` (100), average
larvae per tube `ML` (10), working hours `H` (6). `S` = sum of the scheduled properties.

### RN-NEC-001 — Agents or days

- Entering the days `D`: `Agentes = round(S / R / D, 0)`.
- Entering the agents `A`: `Dias = round(S / R / A, 0)`.
- `Supervisores = round(Agentes / 10, 0)`.

### RN-NEC-002 — Laboratory

```
TubitosPorHora = EL / ML
TubitosPorDia  = TubitosPorHora × H
Tecnicos       = round((S / 10) / TubitosPorDia / Dias, 0); se 0, então 1
```

- **Observation:** in one of the branches the official program divides by `Dias` twice (*probable*
  bug); the LIRAa App uses the formula above.

### RN-NEC-003 — Materials

`BoletinsDiarios = Dias × Agentes × 2` and `Tubitos = Dias × 5 × Agentes`.

- **Source (NEC):** SIS (`TFormCalcNecessidades`), CEVS-RS. **Certainty:** confirmed, except where
  indicated.
