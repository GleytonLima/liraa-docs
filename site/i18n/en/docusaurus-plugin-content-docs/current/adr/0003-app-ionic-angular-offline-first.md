# ADR-0003: App in Ionic + Angular + Capacitor, offline-first

- **Status:** Accepted
- **Date:** 2023 (recorded on 2026-11-28)
- **Deciders:** Gleyton Lima
- **Type:** Retroactive
- **Changed by:** [ADR-0011](0011-pc-como-alvo-principal-pwa.md) (device priority)
- **Partly superseded by:** [ADR-0017](0017-android-como-twa.md) (Android packaging)

## Context

The official Sistema LIRAa/LIA is a Windows desktop program, distributed as an installer and
operated by municipal technicians. The TCC proposed replacing it with an application accessible on
any device (portability non-functional requirement). LIRAa field work happens in places with an
unstable connection, and login is only needed to send the data.

## Decision

The frontend is an **Angular** SPA with **Ionic** components and native packaging via
**Capacitor** (Android). State is managed with **NgRx**. Surveys are kept in the device's local
storage (`@ionic/storage-angular`); the user only needs a connection and login at the time of
sending. The web version is published on Firebase Hosting.

## Alternatives considered

*(inferred — the TCC does not record alternatives)*

- **Native app (Kotlin/Swift)** — two codebases and no web version.
- **Flutter / React Native** — the author already knew Angular well.

## Consequences

- A single codebase for web and Android.
- Survey data not yet sent exists only on the device: clearing the browser
  erases the work. There is no synchronization or backup.
- The home screen (`/levantamentos`) shows only local data; sent data shows up in
  `/levantamentos/admin`, restricted to the `admin-group` group.

## Update (2026-12-02)

Android became a TWA of the site ([ADR-0017](0017-android-como-twa.md)); Capacitor is no
longer published. The `/levantamentos/admin` screen shows the active organization's submissions to
owners and managers, with CSV download ([ADR-0018](0018-organizacoes-multi-tenant.md)); the
`admin-group` group no longer exists.

## References

- TCC, sections 1.3.2 (non-functional requirements) and 2.3 (interface design).
- `liraa-app/package.json`, `liraa-app/capacitor.config.ts`, `liraa-app/firebase.json`.
