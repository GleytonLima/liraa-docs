# Feature: backup copy of the surveys

- **Status:** Approved and implemented in `liraa-app` on 2026-12-03.
- **Basis:** [journey](jornada.md) (F-JOR-004, home screen); [help](ajuda.md) (`dados` article);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline-first).

## Context

Surveys stay only on the device (browser or Android app IndexedDB) until they are delivered or
submitted. Clearing the browser data, changing devices or using another address of the app makes the
work disappear. The backup copy is a **file** that users download and keep themselves: it works
offline and without signing in, and nothing leaves the device without their action. A cloud copy
(draft on the server) was left out, because it needs a backend, conflict handling between devices and
care with personal data.

## F-BKP-001 — Download copy

1. The home screen, with at least one survey, shows the **"Backup copy"** block after the list.
2. "Download backup copy" downloads a `liraa-copia-YYYY-MM-DD.json` file with **all** surveys on the
   device, without the search filter.
3. Format: JSON with `app: "liraa"`, `tipo: "copia-de-seguranca"`, `versao: 1`, `geradoEm` (ISO) and
   `levantamentos` (the objects as stored).
4. The app stores the date of the last copy on the device.

## F-BKP-002 — Copy status

The block shows the status, colored by tone:

| Status | When | Text |
|---|---|---|
| Never | no copy recorded | warning: the surveys are only on this device |
| Out of date | some survey changed after the last copy | warning, with the copy date |
| Up to date | no survey changed after the copy | ✓, with the copy date |

## F-BKP-003 — Restore copy

1. "Restore copy" opens the file picker. It also appears in "Start here" (new device).
2. A file that is not a LIRAa copy (invalid JSON, another `app`/`tipo`, no list): "File not
   recognized" warning, nothing changes.
3. Before writing, the app asks, saying how many surveys are new, how many will be updated and how
   many stay as they are.
4. Merge rule, by `id`: a survey not on the device is added; one that exists is replaced by the copy's
   version **only if it is newer** (`atualizadoEm`); otherwise the device's stays. **Nothing is
   deleted.**
5. After restoring, the list reloads and the block says how many were added and how many updated.

## F-BKP-004 — Persistent storage

On opening, the app asks the browser for persistent storage (`navigator.storage.persist()`), so that
it does not delete the data on its own when space runs low. A refusal or a browser without support
changes nothing.

## Acceptance criteria

1. Downloading the copy and restoring it in another browser brings back the same surveys.
2. Restoring an older copy does not undo what was done afterwards on the device.
3. Any other `.json` does not change the surveys.
4. After changing a survey, the block goes from "up to date" to "out of date".
