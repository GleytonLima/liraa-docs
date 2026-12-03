# ADR-0010: Intentional deviations from the official Sistema LIRAa/LIA

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

[ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md) adopts the official program as the
reference for the rules, and requires an ADR for any intentional deviation. The study of the
official system ([evidence](../sistema-oficial/sistema-liraa-lia-desktop.md)) found behaviors that
look like bugs in the official program or that contradict the LIRAa Manual.

## Decision

The LIRAa App **deviates** from the official program in the points below. All of them are marked
in the rules of [regras-negocio.md](../specs/dominio/regras-negocio.md).

| Rule | Official program | LIRAa App | Reason |
|---|---|---|---|
| RN-SOR-001 | Starting block `Random(k) + Random(2)` (not uniform) | Uniform integer in `[1, round(IA)]` | Unbiased draw |
| RN-SOR-003 | A "Do not survey" neighborhood does not discount the start; the next neighborhood reuses the same start | Discounts the neighborhood's blocks and continues the sequence | Keeps the stratum's systematic sampling continuous |
| RN-SOR-005 | Only warns when the total drawn exceeds `Qa` | Warns above and below | Avoids a sample smaller than planned |
| RN-CON-002 | LIRAa check adds aegypti and albopictus together | Keeps the combined check and adds a per-species warning, as in LIA | Catches errors the sum hides |
| RN-IND-004 | LIA loss without protection (negative or division by zero) | Same rule as LIRAa | Consistency |
| RN-IND-007 | % of strata per range with 2 decimals (`'%1f'`) | 1 decimal | Probable typo |
| RN-IND-008 | Standard deviation from the already rounded variance | Unrounded variance | Precision |
| RN-NEC-002 | One branch divides by "days" twice | Divides once | Probable bug |

The **`.lira`/`.lia` file remains identical** to the official one. The deviations affect the draw,
the warnings and the screens, never the format delivered to the regional offices.

## Alternatives considered

- **Reproduce everything, including the bugs** — maximum compatibility, but keeps biased
  samples and faulty warnings.
- **Fix without recording** — the next reader would think the LIRAa App is wrong relative to the
  official one.

## Consequences

- Compatibility tests compare against the official program in everything except the items above,
  which have their own tests.
- A municipality that redoes the draw in the official program may get different blocks.
- If the Ministry fixes the program, revisit this ADR.

## References

- [regras-negocio.md](../specs/dominio/regras-negocio.md)
- [sistema-oficial/sistema-liraa-lia-desktop.md](../sistema-oficial/sistema-liraa-lia-desktop.md)
