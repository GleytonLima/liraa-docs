# Feature: survey journey (Phase 1)

- **Status:** Implemented in `liraa-app` (2026-11-28), validated on a PC screen (1366 px) and on a
  phone (375 px)
- **Basis:** [experience decisions](../../ux/decisoes-de-experiencia.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md); [ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md).
- **Domain rules used:** RN-TIPO-001, RN-TIPO-002, RN-CON-001 to RN-CON-003, RN-GER-003.

## Goal

The user always knows which step each survey is in, what is missing and what the next step is.

## F-JOR-001 — Steps

The LIRAa survey has 6 steps, in this order (LIA has 4: Registration, Consolidated report, Review and
Delivery, with no sampling plan or draw — [LIA flow](fluxo-lia.md) F-LIA-001):

| # | Step | Screen in Phase 1 |
|---|---|---|
| 1 | Registration | `levantamentos/gerenciar/:id` (general data) |
| 2 | Sampling plan | `levantamentos/plano/:id` (since Phase 2) |
| 3 | Neighborhoods and draw | `levantamentos/sorteio/:id` |
| 4 | Consolidated report | `levantamentos/registrar/:id` |
| 5 | Review | `levantamentos/revisao/:id` (F-JOR-009) |
| 6 | Delivery | `levantamentos/entrega/:id`: `.lira`/`.lia` file and submission to the server (F-JOR-009) |

In Phase 1 some steps share the same screen; Phases 2 and 3 split the screens.

## F-JOR-002 — Status of each step

Each step is in one of these statuses: **Not started**, **In progress**, **Needs attention** or
**Completed**. Rules, calculated from the data saved on the device:

| Step | Completed when | In progress when | Needs attention when |
|---|---|---|---|
| 1 Registration | municipality, period (start and end) and total properties filled in | any of these filled in | — |
| 2 Sampling plan | there is at least 1 stratum and all have properties > 0 and blocks > 0 (typed; old data uses the sum of the neighborhoods) | there are strata, but some are incomplete | — |
| 3 Neighborhoods and draw | every stratum has neighborhoods and a valid draw (F-SOR-002) | some stratum has neighborhoods | some draw is outdated |
| 4 Consolidated report | every stratum has field data without validation errors (RN-CON) | some stratum has field data | some stratum with data has validation errors |
| 5 Review | the user opened the review with the indices on screen and the data has not changed since then (F-JOR-009); or the delivery is already completed with the current data | the data changed after the review | — |
| 6 Delivery | the `.lira`/`.lia` file was downloaded with the current data, or the survey was submitted successfully (submission date recorded) ([files](arquivos-svs.md) F-ARQ-004) | the downloaded file became outdated | — |

A step can only be completed if the previous ones are completed; if they are not, it
shows its own status, but not "Completed".

Submission only completes the Delivery if it was made with the current type (LIRAa or LIA); submissions prior to this
rule, without the stored type, remain valid ([LIA flow](fluxo-lia.md) F-LIA-004). In LIA, the
consolidated report is a single one, for the municipality (F-LIA-001).

## F-JOR-003 — Next step

The **next step** is the first step, in order, that is not completed. The button text states the
step and, in the LIRAa consolidated report, the stratum: "Continue: summary for stratum 2 of 4". A survey with all
steps completed shows "Submitted on dd/mm/aaaa".

## F-JOR-004 — Home screen

- **"Pick up where you left off"** block with the most recently changed survey that has not been
  submitted, its next step and a button that takes you to it.
- Card per survey: **municipality – UF** highlighted, period, type (LIRAa or LIA), progress
  bar of the type's steps, 6 in LIRAa and 4 in LIA (each segment accessible as text), status and next-step button.
- **Empty state (first use):** a "Start here" block with the 6 steps in order, each with its name,
  what is done in it and "Learn more" leading to the [Help](ajuda.md) article (`liraa-e-lia`,
  `estratos`, `sorteio`, `consolidado`, `indices`, `entrega`); a note that LIA has no strata and no
  draw (4 steps) and the "New survey" button (the one in the title is hidden, so there are not two).
- Permanent indication that the data is **saved on this device**.

## F-JOR-005 — Stepper on the survey screens

The survey screens show the type's steps (6 in LIRAa, 4 in LIA) with number, name and
status, highlighting the current one. The current step is identified by name, because the number changes with the
type. Each step that has a screen links to it. On a wide screen (≥ 900 px) the stepper is a side column; on a narrow
screen, a horizontally scrollable strip at the top.

## F-JOR-006 — Registration with municipality search

- A single field searches the municipality by **name** (ignoring accents and case) or by
  **IBGE code**, showing up to 8 results with name, UF and code. Choosing a result fills in
  UF, name and code.
- When the total number of properties is entered, the app immediately shows the survey type (RN-TIPO-001) and, in
  LIA, the percentage and the scheduled properties (RN-TIPO-002).
- In LIA, the app says what happens next ("330 scheduled properties, distributed across the whole urban
  area… There are no strata and no random draw.") and warns when there is stored data of the other type
  ([LIA flow](fluxo-lia.md) F-LIA-002).

## F-JOR-007 — Submission date

On a successful submission, the app records in the local survey the date and time of submission and the type it was
submitted as (`enviadoComoTipo`), used by F-JOR-002 and F-JOR-003. When downloading the file for surveillance, it also records the date and the lines of the
file (`arquivoSVS`), to know whether it became outdated ([files](arquivos-svs.md) F-ARQ-004).

## F-JOR-008 — Wizard navigation bar

Follows the [Padrão Digital Wizard](https://www.gov.br/ds/components/wizard) component:

- The header of the journey screens has only the menu, the title and "Saved on this device"; it does **not** have
  Cancel or Save.
- At the end of each screen, a bar with **Exit** (tertiary; "Cancel" in registration, with a data loss
  warning), **Back** (secondary; does not appear in registration, which is the first step) and **Next**
  (primary, with the name of the next step: "Next: review", "Next: delivery"; in the Delivery,
  the last step, "Finish", which returns to the list).
- On the phone the bar is fixed at the bottom of the screen.
- Since the data is saved on the device on every change, Exit and Back do not lose work; only the
  registration of a new survey, not yet saved, asks for confirmation.

## F-JOR-009 — Review and Delivery screens

The review and the delivery are no longer a modal and become Wizard steps, each with its own screen
(user decision on 2026-11-30: the modal made the Review appear completed without the user having
reviewed anything).

**Review** (`levantamentos/revisao/:id`):

- Shows the survey summary (`ResumoIndicesComponent`): IIP and IB of both species, ITR and,
  in LIRAa, the strata by risk; in LIA, the sample, the loss and the municipality risk
  ([LIA flow](fluxo-lia.md) F-LIA-004).
- Bar: Exit, Back (consolidated report) and **"Next: delivery"**, disabled with the reason while the
  registration or the consolidated report are not completed.
- **Opening the screen** with the indices visible stores `revisao: { revisadoEm, linhas }` in the
  survey, with the lines the file would have now (the same as F-ARQ-004); **moving forward** opens the
  Delivery. Update (2026-12-12): before, only moving forward stored it, and whoever went to the Delivery
  through the step panel found the file blocked without knowing why (P4 of the
  2026-12 heuristic evaluation). The Review stays completed while those
  lines are equal to the current ones; if the data changes, it goes back to "In progress" with the detail "The data
  changed: review again".
- Surveys delivered before this rule (current file or valid submission, without `revisao`) count the
  Review as completed.

**Delivery** (`levantamentos/entrega/:id`):

- What was in the modal: the "File for surveillance" section ([files](arquivos-svs.md)
  F-ARQ-004) and the submission to the server (optional, requires login).
- Delivery status at the top: the step detail (e.g. "File generated on 28/11/2026").
- Available with the Review completed; otherwise, the buttons are disabled with "Open the review and check
  the indices before delivering." and a link to the Review.
- Bar: Exit, Back (review) and **"Finish"**, which returns to the survey list.

The summary modal remains only for "View stratum indices", in the LIRAa consolidated report.

**Acceptance criteria:**

1. Consolidated report completed and review not done: the Review is "Not started" and the next step is
   "Continue: review".
2. Moving forward through the review completes the Review and opens the Delivery; changing a number in the consolidated report afterwards
   brings the Review back to "In progress".
3. In the Delivery, downloading the file completes the Delivery (F-ARQ-004).

## F-JOR-010 — Trash

Surveys are kept only on the device, and deleting one by mistake cannot be undone. So deleting takes
two steps (user's decision on 2026-12-05): the survey goes to the **Trash** and only leaves the device
when someone deletes it from there.

- **Move to trash:** a button with a trash icon on the survey card, on the home screen, with the
  accessible label "Move {municipality} to the trash". It does not ask for confirmation, because it
  can be reversed: the notice "{municipality} was moved to the trash." appears with an **"Undo"**
  button.
- A survey in the trash keeps the date it was moved (`lixeiraEm`) and disappears from the list, the
  search and the "Continue where you left off" block. It stays in the backup copy
  ([F-BKP](copia-de-seguranca.md)).
- **"Trash (N)" link** at the end of the home screen, only when there is something in the trash. It
  also appears in the empty state, when all surveys are in the trash.
- **Trash screen** (`levantamentos/lixeira`): each survey with municipality, period, type and "In the
  trash since {date}", and two buttons:
  - **"Restore"** (secondary): the survey goes back to the list as it was;
  - **"Delete permanently"** (tertiary, red): asks for confirmation in a "Delete permanently" alert,
    which warns that the survey leaves the device and cannot be recovered, and that whatever was
    already sent to the server stays there. Buttons "Cancel" and "Delete".
- Empty trash: "The trash is empty." and a link back to the surveys.
- The trash does not empty itself.

**Acceptance criteria:**

1. Moving to the trash removes the survey from the list and shows "Trash (1)"; "Undo" brings it back.
2. Restoring puts the survey back in the list with its data and steps as they were.
3. Deleting permanently, after confirming, erases the survey from the device; cancelling changes
   nothing.

## Out of scope for Phase 1

Splitting the screens by step, a dedicated review, generation of the `.lira`/`.lia`, LIA flow without strata,
survey cycle. The files ([files for surveillance](arquivos-svs.md)) and LIA
([LIA flow](fluxo-lia.md)) have already been implemented after Phase 1.
