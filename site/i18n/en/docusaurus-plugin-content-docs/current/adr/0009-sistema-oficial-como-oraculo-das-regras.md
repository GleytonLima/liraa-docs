# ADR-0009: Use the official Sistema LIRAa/LIA as the reference for the rules

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

The LIRAa Manual (MS, 2013) describes the LIRAa methodology, but does not include several rules
that the official program applies: LIA does not appear in the manual; the 100%, 33% and 20% ranges
and the cutoffs by number of properties only exist in the program and in state materials. The TCC
(2024) rebuilt some rules by observing the program's screens, without access to the code.

In 2026 the official "LIRAa-LIA Municípios" package (version distributed by SES-MG, files from
December 2020) was analyzed statically: the executable is Delphi, the forms and events
were extracted and the calculation routines were disassembled, without running the program.

## Decision

When the manual is silent or ambiguous, the **behavior of the official Sistema LIRAa/LIA** is the
reference for the LIRAa App's rules. Each extracted rule is recorded in
[specs/dominio](../specs/dominio/regras-negocio.md) with an `RN-*` ID, with the evidence in the
[study of the official system](../sistema-oficial/sistema-liraa-lia-desktop.md) (routine and address in the executable) and the degree of
certainty (*confirmed* or *probable*).

Intentional divergences from the official program (for example, fixing one of its bugs)
require their own ADR.

## Alternatives considered

- **Follow only the 2013 manual** — leaves LIA and the rounding undefined.
- **Interpret freely** — the result would not match what the regional offices receive.

## Consequences

- The calculator tests must reproduce the official program's numbers for the same data.
- The analysis applies to the analyzed version; future versions of the official program need to be
  compared again.
- The official executable and database are not versioned in this repository; only the
  documentation of the rules.

## References

- [sistema-oficial/sistema-liraa-lia-desktop.md](../sistema-oficial/sistema-liraa-lia-desktop.md)
- LIRAa Manual, MS, 2013.
- CEVS/RS, *Dúvidas frequentes LIRAa/LIA* and *Instruções para uso do Sistema LIRAa/LIA*.
