# Feature: importing spreadsheets (strata, neighborhoods and consolidated report)

- **Status:** Proposed on 2026-12-17. The usage hypothesis has not yet been confirmed with
  municipalities (F-IMT-000).
- **Basis:** [volume](volume.md) (list and detail; "bulk import" was left for this spec);
  [sampling plan and draw](plano-e-sorteio.md) (F-PLA-001, F-SOR-001, F-SOR-002);
  [journey](jornada.md) (steps 2 to 4); [LIA flow](fluxo-lia.md) (F-LIA-003);
  [reading the field form from a photo](leitura-por-foto.md) (F-FOT-006, same checking);
  [languages](idiomas.md) (numbers in the language's format); [backup copy](copia-de-seguranca.md).
- **Domain rules:** RN-AMO-003 and RN-AMO-008 (plan), RN-SOR-002 to RN-SOR-005 (neighborhoods and
  draw), RN-CON-001 to RN-CON-003 (consolidated report).

## Context

**Hypothesis:** between the paper and the system, many municipalities move the data through a
spreadsheet, to store, add up and check it, and then type everything again into the system. This
has not been confirmed with technicians. There are signs:

- The Ministry's 2005 manual did the LIRAa in an Excel spreadsheet ("Cálculo de Parâmetros LIRAa"
  (LIRAa Parameter Calculation), "Planilha de Entrada de Dados" (Data Entry Sheet), "Índices"
  (Indices) tab). The computer program came later.
- The list of strata, neighborhoods and blocks comes from the municipality's geographic
  survey, which is usually in a spreadsheet.
- The [volume](volume.md) spec already records that the coordinator types "from spreadsheets and
  field forms", and step 3 already accepts **Paste neighborhood list** (F-SOR-001).

In a large municipality (up to 500 strata, F-VOL-001), typing the plan, the neighborhoods and the
consolidated report again is the longest work of the survey. This spec allows bringing that data
from a spreadsheet in two ways:

1. **Paste from spreadsheet:** copy rows from any spreadsheet and paste them into the app, saying
   what each column is.
2. **Template spreadsheet:** download from the app a spreadsheet already holding the survey's
   strata, fill it in and import it back.

Everything happens **on the device**: no file goes to the server, and it works without internet.

## F-IMT-000 — Confirm the hypothesis (before implementing)

1. Ask technicians from the pilot, from other municipalities or whoever commented on the store:
   - "Do you use a spreadsheet between the field form and the system? Can you send one, even
     empty?"
   - "Where does the list of strata, neighborhoods and blocks come from?"
   - "How long does it take to type one cycle into the system?"
2. With at least three real spreadsheets (without personal data), check whether the columns of
   F-IMT-001 cover what they have and adjust the names and synonyms of F-IMT-002.
3. If nobody uses a spreadsheet, this spec is archived; the neighborhood paste of step 3 stays.

## F-IMT-001 — What is imported

Three tables, one per step. The column names appear in the app's language.

| Table | Step | Columns | Key |
|---|---|---|---|
| **Strata** | 2 (plan) | stratum, properties, blocks | stratum number |
| **Neighborhoods** | 3 (neighborhoods and draw) | stratum, order, neighborhood, blocks | stratum + order |
| **Consolidated report** | 4 | stratum, properties inspected; *Ae. aegypti* in TB and in others; containers with *Ae. aegypti* A1, A2, B, C, D1, D2, E; *Ae. albopictus* in TB and in others; containers with *Ae. albopictus* | stratum number |

- **LIA:** only the consolidated report, with one row and no stratum column (F-LIA-003). Steps 2
  and 3 do not exist in LIA.
- Neighborhoods: the order decides the continuous draw (RN-SOR-003). Without the order column, the
  order of the rows in the spreadsheet applies.
- Not imported: the draw (it is always done in the app, F-SOR-002), review, submission or data from
  another survey.

## F-IMT-002 — Paste from spreadsheet

1. In steps 2, 3 and 4, the step header gets **Import** (a menu with **Paste from spreadsheet**,
   **Download template spreadsheet** and **Import template spreadsheet**). Step 3 keeps today's
   "Paste neighborhood list" inside the stratum detail; the paste here brings neighborhoods from
   **several strata** at once.
2. **Paste from spreadsheet** opens a modal with a text area. The technician copies the rows in the
   spreadsheet (Excel, LibreOffice, Google Sheets) and pastes them. Accepted separators: tab (what
   the spreadsheet copies), semicolon and comma outside a number.
3. The app shows a preview with the first 5 rows and, above each column, a **select field** with
   what it is (the columns of the step's table or "Ignore"):
   - if the first row has recognized names (for example "Stratum", "Properties", "Blocks",
     "Insp.", "A1"…), it becomes the header and the columns come already chosen;
   - without a recognized header, the columns come in the order of F-IMT-001, and the technician
     adjusts them;
   - the choice is kept on the device for the next time a paste is made in the same step.
4. Numbers in the format of the app's language (F-IDI): "1,234" and "1234" both mean one thousand
   two hundred thirty-four in English, and "12.5" is a decimal. A number with a decimal part is an
   error (all columns are counts).
5. Up to **20,000 rows** per paste. **Continue** leads to the checking (F-IMT-005).

## F-IMT-003 — Template spreadsheet

1. **Download template spreadsheet** generates on the device an `.xlsx` named
   `liraa-<municipio>-<periodo>.xlsx` (without accents or spaces), with:
   - an **About** sheet: municipality, type, period, generation date and template version, with the
     instruction "Fill in the sheets and import them into LIRAa. Do not change the column names.";
   - one sheet per table of F-IMT-001 that exists in the survey type, **already holding the
     survey's current data** (registered strata, neighborhoods and consolidated report), and empty
     rows to complete;
   - a fixed, frozen header; data validation in the number cells (integer ≥ 0).
2. The downloaded spreadsheet also serves to **store and work on** the data outside the app. It does
   not replace the [backup copy](copia-de-seguranca.md): it carries no draw, review or history.
3. **Import template spreadsheet** accepts `.xlsx` and `.csv` up to 5 MB:
   - `.xlsx` with the template's sheets: reads each sheet by name and the columns by header, in any
     order;
   - `.xlsx` from another survey (About sheet with another municipality or period): warns "This
     spreadsheet is from {municipality} – {period}" and lets the technician continue;
   - `.xlsx` without the template's sheets, or `.csv`: opens the paste flow (F-IMT-002) with the
     content of the first sheet, for the technician to say what each column is;
   - formulas count by the result already calculated in the spreadsheet.
4. Reading the file uses a library on the device (chosen during implementation), loaded only when
   the import is opened, so as not to weigh down the app.

## F-IMT-004 — Validation

Before showing the checking, each row is checked. Errors block the row; alerts do not.

1. **Errors:** empty number where it is required (strata: properties and blocks; neighborhoods: name
   and blocks), negative number or number with a decimal, text in a number column, stratum that does
   not exist in the survey (neighborhoods and consolidated report), the same key repeated in the
   spreadsheet.
2. **Consolidated report:** an empty cell counts as 0, with the alert "Empty cells counted as 0"
   showing how many.
3. **Alerts**, the same as when typing:
   - strata: recommended composition (RN-AMO-008);
   - neighborhoods: sum of the neighborhoods' blocks different from the stratum's blocks
     (RN-SOR-005);
   - consolidated report: LIRAa and LIA check (RN-CON-002, RN-CON-003); inspected above scheduled.
4. Each error gives the spreadsheet row and the reason: "Row 14: properties is empty".

## F-IMT-005 — Checking and applying

Same pattern as the checking in reading from a photo (F-FOT-006).

1. The screen shows the summary per stratum: **new**, **changes** ("Stratum 3: properties 9,800 →
   10,120") or **same**, and the list of errors and alerts.
2. With errors, **Apply** is disabled, unless the technician ticks **Ignore the {n} rows with
   errors**.
3. **New strata** (step 2) are created with the number from the spreadsheet. A stratum that exists
   in the app and is not in the spreadsheet **is not removed**.
4. The **neighborhoods** of an imported stratum **replace** the whole neighborhood list of that
   stratum (the order matters in the draw, so mixing lists makes no sense).
5. **Strata already drawn:** if the import changes properties, blocks or neighborhoods of a drawn
   stratum, the checking lists those strata separately, with the option **Do not change strata
   already drawn** ticked. Unticked, they change and the draw becomes **outdated** (F-SOR-002).
6. **Values already typed in the consolidated report:** as in F-FOT-006, applying asks **Replace
   with the values from the spreadsheet** or **Keep the typed values** (alert with the negative
   option first).
7. The fields that came from the spreadsheet show the **"From spreadsheet"** tag until they are
   edited by hand.
8. After applying, the notice "Import applied: {n} strata" offers **Undo**, which returns the survey
   to its previous state, as long as the technician does not leave the step.

## F-IMT-006 — Privacy and performance

1. The file and the pasted text are read only on the device and are not stored: after applying or
   cancelling, only the values in the survey remain.
2. No call to the server; it works without internet.
3. With 500 strata and 10,000 neighborhoods, the checking appears within 2 seconds on an ordinary PC,
   and the screen does not freeze during the reading.

## Acceptance criteria

1. Copying 44 rows of strata from Excel (stratum, properties, blocks) and pasting them in step 2
   creates the 44 strata with the right values, and the municipality's totals match those of the
   spreadsheet.
2. A spreadsheet with "1,234" in properties imports 1234 in English; "12.5" in blocks is refused
   with the row and the reason.
3. Downloading a survey's template spreadsheet, filling in the consolidated report of 3 strata and
   importing it shows "changes" for those 3 and "same" for the others.
4. Importing neighborhoods for a drawn stratum, with **Do not change strata already drawn** ticked,
   does not change the stratum or make the draw outdated.
5. **Undo** right after applying returns all values and strata to what they were.
6. With the device offline, everything works.

## Not in this version

- **Reading any spreadsheet automatically**, with an AI model proposing what each column is. Left
  for after F-IMT-000, with real spreadsheets; the paste with column choice covers this case by hand.
- Importing the field form row by row (that is reading from a photo, [F-FOT](leitura-por-foto.md)).
- Importing `.lira` and `.lia` files from the official system ([SVS files](arquivos-svs.md)).
- Importing whole surveys or several surveys at once.
