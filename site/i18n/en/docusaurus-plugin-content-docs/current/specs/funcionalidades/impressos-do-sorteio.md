# Feature: draw printouts (list of blocks and field sheet)

- **Status:** Implemented in `liraa-app` (2026-11-28). `gerarRelatorioSorteioAmostra` marked as
  deprecated since calculator 0.0.5; still present in 0.0.7.
- **Basis:** [sampling plan and draw](plano-e-sorteio.md) F-SOR-003 ("Download PDF");
  [study of the official system](../../sistema-oficial/sistema-liraa-lia-desktop.md);
  LIRAa manual (Ministry of Health, 2013), sections 4.3, 5 and 6.1 and Annex III;
  [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (official system as reference);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (calculation in the library).
- **Domain rules:** RN-SOR-003 (continuous draw), RN-SOR-004 ("Do not survey"),
  RN-AMO-002 (fraction inspected in the block: 50% or 20%).

## Context

**What the official system does.** On the "Definição de quarteirões" screen, the **Imprimir** button has two
options: "all neighborhoods of the current stratum" or "the current neighborhood". The printout has stratum, neighborhood,
blocks, blocks to work and the drawn blocks (`DefinicaoQuart` table). The manual
says what it is for: **making it easier to distribute supervisors and agents**. The app's current PDF
(`gerarRelatorioSorteioAmostra`, in the calculator) follows that printout.

**What the agent takes to the street.** The official field form is the **Boletim de Campo e
Laboratório (BCL)** (Field and Laboratory Form), from Annex III of the manual: one row per property visited (block, property,
worked, closed or refused, containers with foci). The app does not replace the BCL.

**What is missing.** Neither the official system nor the manual has a sheet for the supervisor and the agent to
track **which drawn blocks have already been done**. There is no public template. Today this is
done by hand on the printed list.

**Defects of the current PDF:**

1. Breaks a number in the middle of the cell ("103,1" on one line and "07" on the next).
2. Prints the strata with an **outdated draw** (F-SOR-002), whose numbers are no longer valid.
3. Name "Liraa App", title "Sorteio Quarteirões", teal header outside the Padrão Digital
   ([ADR-0012](../../adr/0012-padrao-digital-de-governo-sem-marca-govbr.md)).
4. Does not state the field rule (how many properties to inspect in the block) or when the draw was done.
5. It is generated inside the calculation library: each visual tweak requires publishing a new version of it.

## F-IMP-001 — List of drawn blocks

Same content and purpose as the official printout (distributing the work), corrected.

- **Title:** "List of drawn blocks". Header with "LIRAa", municipality – UF, period,
  type (LIRAa) and the generation date and time.
- **One section per stratum:** "Stratum N", properties, sample blocks, starting block,
  date and time of the draw and the field rule ("Inspect 20% of the properties in each block: do
  one, skip four", or 50% / "do one, skip one", according to RN-AMO-002).
- **Table by neighborhood, in draw order:** neighborhood, blocks in the neighborhood, blocks to
  work and the drawn blocks. The numbers are separated by comma and space and **are never
  split**: line breaks only happen between numbers.
- A neighborhood with no drawn blocks shows **"Do not survey"** (RN-SOR-004).
- A stratum **not drawn** or with an **outdated draw** is not included with numbers: only the
  line "Stratum N — draw pending" (or "outdated: redo the draw") appears, so nobody uses
  blocks that are not valid.
- Portrait (A4), Padrão Digital: dark text on white, dark-blue table header,
  sans-serif font of at least 10 pt; footer "Page X of Y".

**Acceptance criteria:**

1. With block 107 in a neighborhood, "107" appears whole on a single line of the PDF.
2. A stratum with an outdated draw shows no block number.
3. The header has "LIRAa", the municipality and the period; the stratum has the starting block and the field
   rule.

## F-IMP-002 — Stratum field sheet

For the supervisor to distribute the blocks and the agent to mark what is done. It complements the BCL:
the sheet tracks **blocks**; the BCL records **properties**.

- **One sheet (or more) per stratum,** starting on a new page.
- **Header:** "Field sheet — Stratum N", municipality – UF, period, starting block, the field
  rule (as in F-IMP-001) and lines for "Supervisor" and "Agent(s)".
- **By neighborhood, in draw order:** title with the neighborhood name and how many blocks to work;
  then **one row per drawn block**, with the columns:

  | Done | Block | Agent | Date | Properties visited | Note |
  |---|---|---|---|---|---|
  | ☐ | 2 | | | | |

  - "Done" is a box to tick by hand; the other fields are left blank to fill in.
  - Rows at least 8 mm high, for handwriting.
- A **"Do not survey"** neighborhood appears with its name and the notice "Do not survey: no blocks drawn",
  with no rows.
- When a neighborhood's table runs past a page, the column header and the neighborhood name
  ("Centro — continued") are repeated.
- **At the end of the stratum, a check box:** blocks to work in the stratum, space for
  "done" and "remaining", and "Checked by ________ on ___/___/_____".
- Same rules for a stratum not drawn or outdated as in F-IMP-001: the sheet for that stratum is not
  generated, and the app warns which ones were left out.

**Acceptance criteria:**

1. A stratum with 83 drawn blocks in 4 neighborhoods generates 83 block rows, grouped
   in the 4 neighborhoods, in draw order, plus the check box.
2. When a page break occurs in the middle of a neighborhood, the next page repeats the column header and the
   neighborhood name with "— continued".
3. A "Do not survey" neighborhood appears with no rows, with the notice.

## F-IMP-003 — Where to download and what is included

In step 3 (neighborhoods and draw), replacing the "Download PDF" button:

- **"Download list"** and **"Download field sheet"**, each with the choice **"This stratum"** or
  **"All drawn strata"** (like the two options of the official system).
- The buttons stay disabled while there is no validly drawn stratum.
- When generating "all", if any stratum is pending or outdated, the app warns how many and which
  were left out ("Strata 4 and 7 were left out: random draw outdated").
- The file has a name that says what it is: `relacao-quarteiroes-alvaraes-am-2026-11.pdf`,
  `folha-campo-estrato-1-alvaraes-am-2026-11.pdf` (no accents, municipality and month of the period).
- **"Share list"** (text) stays as it is (F-SOR-003).

**Acceptance criterion:** with 3 strata, 1 of them outdated, "All drawn strata" generates
the PDF with 2 strata and warns that the third was left out.

## F-IMP-004 — Generation in the app

- The PDFs are now generated in the **app** (`jspdf` and `jspdf-autotable`, which the app already uses), from
  the draw data (`dadosAmostra`) and the status functions (`situacaoSorteio`) in
  `estratos.ts`. Printing is presentation, not a calculation rule: it stays outside the library
  ([ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md)).
- The field rule (50% or 20%) and the starting block come from the calculator (RN-AMO-002, RN-SOR-001),
  as already happens in the plan summary.
- The calculator's `gerarRelatorioSorteioAmostra` is marked as deprecated in the next version and removed
  after the app stops using it.

## Out of scope

- **Marking completed blocks inside the app** (digital checklist, synchronized between
  agents): depends on validating the demand with coordinators
  ([experience decisions](../../ux/decisoes-de-experiencia.md#o-que-ainda-não-foi-validado-com-usuários)).
- Generating or printing the **BCL**: it is an official Ministry of Health form and is still used
  as it is.
- Map or sketch of the blocks ([ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md)).

## Implementation plan (completed on 2026-11-28)

1. `liraa-app/src/app/levantamento/impressos-sorteio.ts`: pure functions that build the content of the
   two printouts (sections, tables, notices) from the strata, with tests; and the PDF generation
   with `jspdf-autotable` (`didParseCell` to keep numbers from splitting, header repeated per page).
2. Step 3: replace "Download PDF" with "Download list" and "Download field sheet", with the choice of
   scope and the notice of strata left out.
3. Tests: numbers without breaks (cell text), outdated strata left out, 83 rows in
   4 neighborhoods, "Do not survey", neighborhood continuation across pages, file name.
4. Check the generated PDFs with the Alvarães test survey and with a neighborhood with a long name.
5. Calculator: mark `gerarRelatorioSorteioAmostra` as deprecated in the next version.
6. Update F-SOR-003 in [sampling plan and draw](plano-e-sorteio.md).
