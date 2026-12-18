# Feature: backup copy of the surveys

- **Status:** Approved and implemented in `liraa-app` on 2026-12-03. On 2026-12-18 the
  block left the home screen: there it kept asking for a copy, in a warning tone, and made the app
  feel unsafe.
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

1. The home screen, with at least one survey, shows a **"Backup copy"** link at the end, next to the
   Trash link, with no status or warning. It opens the `levantamentos/copia-de-seguranca` screen, with
   the copy status (F-BKP-002) and the download and restore buttons.
2. "Download backup copy" downloads a `liraa-copia-YYYY-MM-DD.json` file with **all** surveys on the
   device, without the search filter.
3. Format: JSON with `app: "liraa"`, `tipo: "copia-de-seguranca"`, `versao: 1`, `geradoEm` (ISO) and
   `levantamentos` (the objects as stored).
4. The app stores the date of the last copy on the device.

## F-BKP-002 — Copy status

The copy screen shows the status in plain text, **without a warning color**. It informs; it does not
nag:

| Status | When | Text |
|---|---|---|
| Never | no copy recorded | the surveys are saved on this device; there is no copy yet |
| Out of date | some survey changed after the last copy | the copy date and that there are later changes |
| Up to date | no survey changed after the copy | ✓, with the copy date |

## F-BKP-003 — Restore copy

1. "Restore copy" opens the file picker. It also appears in "Start here" (new device).
2. A file over **20 MB**: "File too large" warning, and the file is not even read. Nothing changes.
3. A file that is not a LIRAa copy (invalid JSON, another `app`/`tipo`, no list) or where no survey
   passes the check in item 4: "File not recognized" warning, nothing changes.
4. Each survey in the copy is checked: the `id` in the format the app generates (UUID) and
   `atualizadoEm`, when present, a valid ISO date at most 1 day ahead of the device clock. A survey
   from an old version, without `atualizadoEm`, is accepted. One that fails is left out.
5. Before writing, the app asks, saying how many surveys are new, how many will be updated and how
   many stay as they are; and, if any was left out by item 4, how many.
6. Merge rule, by `id`: a survey not on the device is added; one that exists is replaced by the copy's
   version **only if it is newer** (`atualizadoEm`); otherwise the device's stays. **Nothing is
   deleted.**
7. After restoring, the list reloads and the block says how many were added and how many updated.

## F-BKP-004 — Persistent storage

On opening, the app asks the browser for persistent storage (`navigator.storage.persist()`), so that
it does not delete the data on its own when space runs low. A refusal or a browser without support
changes nothing.

## F-BKP-005 — Suggestion at milestones

1. The app suggests a copy at two moments, when there is work that is costly to redo:
   - **draw:** all strata drawn, after the draw notice goes away;
   - **consolidated report:** consolidated report completed, when the Review opens.
2. It is a notice at the top, for 15 seconds, with "Not now" and "Download copy". It does not block
   the screen.
3. **Once per milestone of each survey**, whatever the answer. The device stores the milestones
   already suggested; if it cannot store them, it does not suggest.
4. A survey already delivered gets no suggestion.
5. "Download copy" does the same as F-BKP-001 and confirms with "Copy downloaded. Keep the file off
   this device."

## Acceptance criteria

1. Downloading the copy and restoring it in another browser brings back the same surveys.
2. Restoring an older copy does not undo what was done afterwards on the device.
3. Any other `.json` does not change the surveys.
4. After a survey is changed, the copy screen says there are changes after the last copy.
5. A file over 20 MB, or a copy with no valid survey, does not change the surveys; surveys outside
   the format are counted in the confirmation and not written.
6. The home screen shows only the link, with no warning color, whether or not a copy exists.
7. Completing the draw suggests the copy once; redoing the draw does not suggest it again.
