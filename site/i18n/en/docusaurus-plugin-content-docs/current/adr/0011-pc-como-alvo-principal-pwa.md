# ADR-0011: PC browser as the main target, distributed as a PWA

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New
- **Changes:** the device priority of [ADR-0003](0003-app-ionic-angular-offline-first.md)
  (the technology and offline-first still apply)

## Context

The app was designed for phones (single-column screens for 375 px). The analysis of the real
LIRAa/LIA flow ([experience decisions](../ux/decisoes-de-experiencia.md#quem-usa-e-onde)) shows that
the main user is the **municipal coordinator**. They set up strata and neighborhoods, run the draw
and transcribe the consolidated report from the agents' paper bulletin, almost always on a
department **computer**. The agent in the field uses paper.

The project already builds a web application and is already a PWA: it has a service worker
(`angular.json`, `"serviceWorker": true`), a manifest in `standalone` mode and publication on
Firebase Hosting. Only the side navigation (`ion-split-pane`) adapts to wide screens; the content
screens do not.

## Decision

1. The **PC browser** (Chrome/Edge, screens from 1366 × 768) is the main experience target.
   The phone is a secondary target and must remain good, without being a squeezed version.
2. The main distribution is the **web version installable as a PWA**, with a desktop icon,
   its own window and offline use. The Android app via Capacitor still exists, but is not a
   priority.
3. The layout is **responsive by breakpoints**: 1 column below 900 px; list and detail
   side by side from 900 px. Main data is never edited in a floating modal.
4. **Keyboard** navigation is a requirement: Tab order the same as the bulletin's, Enter moves
   forward, shortcuts for next and previous stratum.

## Alternatives considered

- **Keep the phone as the main target** — goes against who actually uses the app most of the
  time.
- **Native desktop app (Electron/Tauri)** — would repeat the installer model of the official
  program, which the project wants to move past; the PWA already installs and works offline
  without it.
- **Rewrite with another framework** — the problem is layout, not technology.

## Consequences

- The experience plan and the feature specs now design the wide screen first.
- Usability tests include a PC with keyboard and mouse, besides the phone.
- Local storage must be persistent in the PC browser too (requesting
  `navigator.storage.persist()`), since clearing the browser would erase the work.
- The Android app may be discontinued in the future, if Phase 0 of interviews confirms that no one
  uses it; that would require a new ADR.

## Update (2026-12-02)

Android was not discontinued: it became a TWA of the PWA itself
([ADR-0017](0017-android-como-twa.md)), updated on every site deploy.

## References

- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
- `liraa-app/angular.json`, `liraa-app/src/manifest.webmanifest`, `liraa-app/src/app/app.component.html`
