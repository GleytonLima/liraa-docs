# Specifications (Spec-Driven Development)

This directory is the source of truth for the **behavior** of the LIRAa App. The code in the other
repositories implements what is here; when the two diverge, the spec holds until it is changed
through a PR (see [ADR-0002](../adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

## Organization

| Folder | Contents |
|---|---|
| [`dominio/`](dominio/regras-negocio.md) | LIRAa/LIA business rules, independent of screens or technology |
| `funcionalidades/` | App feature specifications (flow, screens, acceptance criteria) |

The reasons behind the architecture choices are in [`../adr/`](../adr/README.md). The evidence for
the rules extracted from the official program is in [`../sistema-oficial/`](../sistema-oficial/sistema-liraa-lia-desktop.md).

## Business rules

Each rule has a stable ID in the format `RN-<ÁREA>-NNN`:

| Area | Subject |
|---|---|
| `TIPO` | Choice between LIRAa and LIA |
| `AMO` | Sampling plan (sample size, blocks) |
| `SOR` | Draw of blocks |
| `CON` | Consolidated report and check of field data |
| `IND` | Indices (IIP, IB, ITR, loss) and risk classification |
| `ARQ` | `.lira` / `.lia` files |
| `NEC` | Needs planning |
| `GER` | General rules (rounding, index with no properties inspected) |

Each rule includes:

- **Rule** — what must happen, in domain language;
- **Formula / pseudocode**, when there is a calculation;
- **Examples** — expected inputs and outputs, which become tests;
- **Source** — manual, technical note, or official program (with a link to the evidence);
- **Certainty** — *confirmed* (read in the code or standard) or *probable* (inferred);
- **Implementation** — the status in the code (where it is and whether it diverges) is in the [calculator status](dominio/situacao-calculadora.md).

IDs are never reused. A rule that no longer applies is marked as **revoked**, with the
reason.

## Traceability

- Tests in `liraa-calculadora-typescript` cite the ID in the test name
  (e.g., `it("RN-TIPO-001: ...")`).
- PRs that change behavior cite the affected IDs.
- Feature specs reference the rules by their IDs, without repeating the content.

## Flow to change a rule

1. Open a PR in `liraa-docs` changing the spec (and an ADR, if the change is one of direction).
2. Update the tests in the calculator, citing the ID.
3. Implement in the code until the tests pass.
