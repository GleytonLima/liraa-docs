# ADR-0001: Record architecture decisions with ADRs

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

LIRAa was born as the final paper (TCC) of the Full Stack Web Development graduate program (PUC
Minas, 2024). The architecture decisions are scattered across the TCC text, the code of seven
repositories and the author's memory. When the project was resumed in 2026, several "whys" were no
longer obvious — for example, why there is a first version in Spring Boot + PostgreSQL + Keycloak
(2022) that was abandoned in favor of a serverless architecture (2024).

The project will now be developed with the help of AI agents, which need explicit, versioned
context so they do not reopen decisions already made.

## Decision

Every decision that affects structure, technology, external integration or a relevant business rule
will be recorded as an ADR in `liraa-docs/adr/`, numbered sequentially, in the format of
[0000-template.md](0000-template.md). Decisions prior to this ADR will be recorded as
**retroactive**, with the context rebuilt from the TCC and the code, marking what was
inferred.

ADRs are not edited after being accepted, except to change the status. A change of direction
produces a new ADR that **supersedes** the previous one.

## Alternatives considered

- **Keep the decisions only in the TCC** — the document is static, does not evolve with the code
  and is not read by agents or by people arriving at the repository.
- **GitHub wiki** — it lives outside the versioning alongside the specs and does not show up in PRs.

## Consequences

- Each PR that changes the architecture must include or reference an ADR.
- The index in [README.md](README.md) must be maintained.
- Low cost: one markdown file per decision.

## Update (2026-12-02)

Besides the status, an accepted ADR may receive a short "Update (YYYY-MM-DD)" note at the end
when part of it becomes outdated without justifying a new ADR. The original text does not change.

## References

- Michael Nygard, *Documenting Architecture Decisions* (2011).
- [ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)
