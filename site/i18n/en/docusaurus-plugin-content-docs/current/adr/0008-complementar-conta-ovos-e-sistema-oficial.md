# ADR-0008: Position the LIRAa App as a complement to Conta Ovos and the Sistema LIRAa/LIA

- **Status:** Proposed
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

Research done in November 2026:

- The Ministry of Health has **not** released a web or app version of the Sistema LIRAa/LIA. The
  version distributed by the state health departments is the 2017/2020 desktop program, which
  generates the `.lira` and `.lia` files sent to the regional offices.
- The *Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas* (MS, April 2025)
  prioritize monitoring with **ovitraps** and keep LIRAa/LIA mandatory **at least once a
  year**, in the pre-epidemic period. Municipalities and states run 1 to 4 cycles.
- Ovitraps already have an official tool, **Conta Ovos** (Fiocruz, CEFET-RJ, FGV, under
  MS supervision). It covers ovitraps, block visits with A1 to E containers, EDLs,
  maps and has a REST API, but it does **not** do sampling plans, draws, strata or IIP/IB/ITR.

## Decision (proposed)

The LIRAa App focuses on what no modern official tool does — the sample-based survey of LIRAa and
LIA — and integrates with the existing tools instead of competing:

1. faithfully reproduce the rules of the Sistema LIRAa/LIA (see [ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md));
2. export the `.lira` and `.lia` files in the official format, so the municipality keeps
   delivering what the regional office expects;
3. evaluate sending the LIRAa block visits to Conta Ovos via API.

## Alternatives considered

- **Also build ovitrap monitoring** — would duplicate an official tool already
  adopted by more than 1,600 municipalities.
- **Replace the official submission** with our own backend — would require buy-in from the Ministry
  and the state health departments.

## Consequences

- The `.lira`/`.lia` format becomes a first-class requirement.
- Our own backend becomes optional (dashboards and history), not the official channel.
- Risk: Fiocruz may add a LIRAa module to Conta Ovos; reassess periodically.

## Update (2026-12-02)

Items 1 and 2 are implemented: official system rules in `liraa-calculadora-typescript`
([ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md)) and `.lira`/`.lia` files in the
Delivery step. Item 3 (sending to Conta Ovos) is still under evaluation, so the status remains
Proposed.

## References

- Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas — Vigilância entomológica
  e controle vetorial (MS, 2025).
- Nota Técnica nº 3/2025-CGARB/DEDT/SVSA/MS (ovitraps).
- Conta Ovos manual — https://contaovos.com
