# Feature: sampling plan and draw (Phase 2)

- **Status:** Implemented (calculator 0.0.4 published on npm; `liraa-app` on 2026-11-28)
- **Basis:** [experience decisions](../../ux/decisoes-de-experiencia.md);
  [journey](jornada.md) steps 2 and 3; [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md).
- **Domain rules:** RN-AMO-001 to RN-AMO-008, RN-SOR-001 to RN-SOR-005.

## F-PLA-001 — Sampling plan screen (step 2)

- Its own screen (`levantamentos/plano/:id`), no modal. List of strata and selected stratum
  as defined in [volume](volume.md) F-VOL-002 to F-VOL-005: side by side on PC, with separate
  scrolling; selector with a full-screen list below 900 px.
- Each stratum asks only for **properties** and **blocks** (RN-AMO-003: the number of blocks is
  typed, not the sum of the neighborhoods).
- While typing, calculated values appear: scheduled properties, properties per block, fraction inspected
  in the block (50% or 20%), sample blocks, % of blocks and interval
  (RN-AMO-001 to 006).
- Non-blocking composition alert (RN-AMO-008).
- Municipality totals in the title row ([volume](volume.md) F-VOL-003): strata, properties in the
  strata, scheduled properties and sample blocks.
- Add and remove a stratum; removing asks for confirmation if the stratum already has neighborhoods or a draw.

## F-SOR-001 — Neighborhoods and draw screen (step 3)

- Same list and detail as step 2 ([volume](volume.md) F-VOL-003), with search also by the name
  of the neighborhood and totals of strata and drawn blocks. For the selected stratum, the plan summary (F-PLA-001) and the neighborhoods table
  **editable inline**: name and blocks, in draw order.
- Reorder neighborhoods (move up and down), because the order changes the continuous draw (RN-SOR-003).
- **Paste neighborhood list**: one line per neighborhood, `nome;quarteirões` or `nome<TAB>quarteirões`
  (spreadsheet).
- Live check (RN-SOR-005): sum of the neighborhoods against the stratum total; after the draw,
  drawn blocks against the sample.

## F-SOR-002 — Explicit, locked draw

- The draw only happens when the user clicks **"Draw blocks"** (fixes critique U8:
  opening the screen does not draw or save anything).
- After the draw the result is **locked** and shows the date and time and the starting block.
- **"Redo random draw"** asks for confirmation: redoing replaces all blocks of the stratum.
- If the user changes properties, blocks or neighborhoods of a stratum already drawn, the draw is
  marked as **outdated** and step 3 goes back to "In progress" until it is redone.

## F-SOR-003 — Draw result

- Drawn blocks in **large numbers** per neighborhood; a neighborhood with no draw shows
  **"Do not survey"** (RN-SOR-004).
- **Share** the list as text (by neighborhood), using the system share sheet when available
  and, if not, copying to the clipboard.
- **Download list** and **Download field sheet**, for the current stratum or all drawn strata
  ([draw printouts](impressos-do-sorteio.md) F-IMP-001 to F-IMP-004).

## Out of scope for Phase 2

Drag and drop to reorder (move up/down stays), block map (ADR-0013), consolidated report.
