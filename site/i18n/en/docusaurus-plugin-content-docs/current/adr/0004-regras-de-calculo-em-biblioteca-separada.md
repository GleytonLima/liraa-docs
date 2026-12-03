# ADR-0004: Isolate the calculation rules in a TypeScript library

- **Status:** Accepted
- **Date:** 2023 (recorded on 2026-11-28)
- **Deciders:** Gleyton Lima
- **Type:** Retroactive

## Context

The LIRAa calculations (sample size, block draw, IIP, IB, ITR, risk
classification) are the most critical part of the system and are not fully described in the LIRAa
Manual (2013). They need to be tested in isolation and may be used both in the app and in the backend.

## Decision

The calculation rules live in the `liraa-calculadora-typescript` package, published on npm and
consumed by `liraa-app` as a versioned dependency. The API documentation is generated with TypeDoc
and published on GitHub Pages.

## Alternatives considered

*(inferred)*

- **Calculation inside the app** — would prevent reuse in the backend and mix rules with interface.
- **Calculation only in the backend** — would break offline use (see [ADR-0003](0003-app-ionic-angular-offline-first.md)).

## Consequences

- The rules can be tested with unit tests without an interface.
- Every rule change requires publishing a new version of the library and updating the app.
- The backend (`liraa-backend-serverless`) currently does **not** use the library: it validates the
  payload with JSON Schema and trusts the indices already calculated on the client.
- The library becomes the reference implementation of the `RN-*` rules (see
  [specs](../specs/README.md)).

## References

- https://github.com/GleytonLima/liraa-calculadora-typescript
- TCC, section 2.1.5.
