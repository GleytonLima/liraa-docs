# ADR-0002: Use liraa-docs as the hub for specs, business rules and ADRs

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

The project is split into independent repositories:

| Repository | Role |
|---|---|
| `liraa-calculadora-typescript` | Calculation library (sampling plan, draw, indices) |
| `liraa-app` | Ionic + Angular SPA/app |
| `liraa-backend-serverless` | API, Lambdas and infrastructure (Terraform) |
| `liraa-docs` | Documentation and diagrams |
| `liraa-backend`, `liraa-keycloak`, `liraa-pgsync` | First version (2022), discontinued |

The LIRAa/LIA business rules (for example, when to do LIA, sample size, risk ranges, format of the
`.lira` file) are used by more than one repository: the calculator implements them, the app displays
them and the backend validates them. We will adopt a **Spec-Driven Development** approach, in which
the specification is written before the code and serves as the source of truth for people and AI
agents.

## Decision

The `liraa-docs` repository becomes the **single source** of:

- `specs/` — domain and feature specifications, with identified rules
  (`RN-<ÁREA>-NNN`);
- `adr/` — architecture decision records;
- `sistema-oficial/` — evidence extracted from the official Sistema LIRAa/LIA;
- `diagramas/` — PlantUML diagrams (already existing).

The code repositories reference the rules by their IDs (in tests, comments and PRs) and
will have a `CLAUDE.md` pointing to this repository.

## Alternatives considered

- **Monorepo** — specs and code side by side is the ideal arrangement for SDD, but it requires
  migrating history and the CI pipelines (Firebase Hosting and AWS deploy). It may be reassessed in
  a future ADR.
- **Specs in each repository** — the shared rules would end up duplicated or
  diverging between calculator, app and backend.

## Consequences

- Rule change = PR in `liraa-docs` first, then in the code repositories.
- Risk of the spec and the code diverging; mitigated by the calculator tests citing the rule
  IDs.
- Agents working in a code repository need to read `liraa-docs` (instruction in each repo's
  `CLAUDE.md`).

## Update (2026-12-02)

Each code repository points here through `AGENTS.md`, not `CLAUDE.md`. The documentation
is also published as a Docusaurus site ([ADR-0019](0019-site-da-documentacao-com-docusaurus.md)).

## References

- [specs/README.md](../specs/README.md)
- [ADR-0001](0001-registrar-decisoes-com-adr.md)
