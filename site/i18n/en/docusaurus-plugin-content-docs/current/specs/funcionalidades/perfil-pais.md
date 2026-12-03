# Feature: country profile (Brazil and Latin America)

- **Status:** Approved on 2026-12-01 (Brazil and Honduras); expanded the same day to the 19
  Spanish- and Portuguese-speaking countries of Latin America. Implemented in `liraa-app` (2026-12-01):
  F-PAIS-001, F-PAIS-002, the F-PAIS-003 notice in registration and in the Review, and from F-PAIS-004 the
  part that hides the file outside Brazil (submission to the organization works in all countries, ADR-0018). Done on
  2026-12-03: notice in the indices PDF (calculadora 0.0.8), Delivery outside Brazil completed through the PDF,
  footer (see F-PAIS-004) and accented names for Honduras.
- **Basis:** [ADR-0016](../../adr/0016-perfil-de-pais.md); [languages](idiomas.md) (ADR-0015);
  [journey](jornada.md); [files for surveillance](arquivos-svs.md); [submissions API](api-envios.md).
- **Origin:** a Play Store comment asking whether the app works for Honduras.

## Context

The app's method is the LIRAa/LIA of the Brazilian Ministry of Health. Outside Brazil there is, in general, no
equivalent official method the app could follow; Honduras, for example, is redesigning its
entomological surveillance guidelines (EGI-Arbovírus 2026, see ADR-0016). The country profile separates
what belongs **to the country** (territory, delivery, agency) from what belongs **to the method** (calculations), without
pretending that the Brazilian method is another country's standard.

## F-PAIS-001 — Choosing the country

1. The survey registration has the **Country** field, before the municipality, with the 19 countries below:
   Brazil at the top and the others in alphabetical order of their name in the active language.
2. Initial value: the country of the last survey created on the device; on the first one, Brazil — except
   with the app in Spanish, when the field starts empty and is required (we do not guess the country).
3. The country is stored in the survey (`pais`, ISO 3166-1 alpha-2 code: `"BR"`, `"HN"`, `"MX"`…).
   Old surveys, without the field, are from Brazil.
4. Changing the country of a survey with a selected municipality clears the municipality (asks for confirmation).
   Until the confirmation comes, the selected municipality is still shown with its own code.

**Acceptance criteria**

1. An old survey opens as Brazil, with no change at all.
2. With Honduras selected, the municipality search finds "La Ceiba – Atlántida" and does not find
   "Alvarães".

## F-PAIS-002 — Territory

Brazil uses the IBGE list (`estados.json`, 27 UFs, 5,570 municipalities). The others use the COD-AB
(*Subnational Administrative Boundaries*) from OCHA/HDX, **CC BY-IGO** license, which requires citing the
source: the app shows the credit ("Municipalities: OCHA/HDX, from {fonte}") next to the search.

| Country | Level used | Unit | Count | Grouped by | Source on HDX |
|---|---|---|---|---|---|
| Argentina (AR) | 2 | department / partido | 525 | province | Instituto Geográfico Nacional |
| Bolivia (BO) | 3 | municipality | 339 | department | Ministerio de Desarrollo Rural y Tierras |
| Chile (CL) | 3 | commune | 345 | region | Biblioteca del Congreso Nacional |
| Colombia (CO) | 2 | municipality | 1,122 | department | DANE |
| Costa Rica (CR) | 2 | canton | 84 | province | INEC |
| Cuba (CU) | 2 | municipality | 168 | province | **GADM** |
| El Salvador (SV) | 3 | district (former municipality) | 266 | department | **GADM** |
| Ecuador (EC) | 2 | canton | 223 | province | INEC |
| Guatemala (GT) | 2 | municipality | 342 | department | CONRED |
| Honduras (HN) | 2 | municipality | 298 | department | SINIT/SEPLAN |
| Mexico (MX) | 2 | municipality | 2,457 | state | INEGI |
| Nicaragua (NI) | 2 | municipality | 153 | department | **GADM** |
| Panama (PA) | 2 | district | 76 | province | **GADM** |
| Paraguay (PY) | 2 | district | 263 | department | INE |
| Peru (PE) | 3 | district | 1,873 | province, department | Instituto Geográfico Nacional |
| Dominican Republic (DO) | 3 | municipality | 155 | province | Oficina Nacional de Estadística |
| Uruguay (UY) | 1 | department | 19 | — | **GADM** |
| Venezuela (VE) | 2 | municipality | 336 | state | Instituto Nacional de Estadística |

Choices that are not obvious:

- **El Salvador**: since May 2024 there are 44 municipalities and 262 districts (the former municipalities). The
  app uses the districts, which correspond to the towns where fieldwork happens.
- **Uruguay**: HDX level 2 only has placeholder names ("n.a2"); the app uses the 19 departments,
  which there are the main local government (intendencias).
- **Argentina**: HDX does not have the municipalities; level 2 is departments/partidos.
- **Peru**: there are districts with the same name; the grouping shows "province, department".
- **Dominican Republic**: the "Municipio" prefix was removed from the names.
- Haiti is left out while the app does not speak French.

**Model.** The municipality code is stored in `municipioIBGE` in Brazil and in `municipioCodigo` in the others
(HDX P-code: country code + digits, e.g. `HN0801`, `MX14039`), so as not to mix code
systems. `municipioUF` stores the UF abbreviation in Brazil and the grouping name in the others (e.g.
"Francisco Morazán"), which is what appears in the titles. The search accepts the code with or without the prefix.

**Loading.** The Brazil list ships with the app; the other 18 are separate files (0.6 to 90 KB),
loaded when the country is chosen and kept by the service worker for offline use.

**Other names.** The search also finds the municipality by well-known names that are not the official one: in
Honduras, the capital is the municipality "Distrito Central" and is found by "Tegucigalpa" and
"Comayagüela".

**Data quality (lists generated on 2026-12-01):**

- Honduras and Peru come almost without accents. In Honduras, the 18 departments were accented by hand
  and, on 2026-12-03, 75 municipalities from the Spanish Wikipedia list (Anexo:Municipios de Honduras,
  revision of 2026-03-13), matching the unaccented name within the department; names that differ by more
  than the accent were kept as in HDX (e.g. "Wampusirpi", "San Juan de Flores"). Peru: pending.
- Some lists are from previous years (e.g. Panama has 76 districts on HDX; today there are more).
- In Honduras, six municipalities have different names across HDX layers (e.g. HN0413 "Nueva
  Arcadia" × "La Entrada"); the boundaries layer name prevails.

## F-PAIS-003 — Method and notice

1. The method is LIRAa/LIA in all profiles (calculator calculations, unchanged).
2. Outside Brazil, the registration screen, the Review and the indices PDF show the fixed notice
   **"LIRAa method — Brazilian Ministry of Health. Indices and risk ranges follow the Brazilian
   standard."** (translated). The notice cannot be closed.
3. The risk ranges (RN-IND-006) and the A1 to E container classification appear with the same
   note. When a country publishes its own rules, they come in as profile parameters, through a new
   spec.

**Acceptance criterion:** outside Brazil, the Review shows the notice above the municipality risk.

## F-PAIS-004 — Delivery and submission

| | Brazil | Other countries |
|---|---|---|
| `.lira`/`.lia` file | Yes (F-ARQ-004) | **No** — the file belongs to the official Brazilian program |
| Indices PDF | Yes | Yes, with the method notice |
| Submission to the server | Yes (optional) | Yes (optional), to the active organization ([organizations](organizacoes.md)) |
| Footer | "Not an official system of the Brazilian Ministry of Health or of any other government." | the same |

In LIRAa, the Delivery step outside Brazil offers the indices PDF (with the method notice on every page)
and is completed by downloading it; like the file, the PDF becomes "out of date" if the data change
afterwards. LIA has no indices PDF: outside Brazil, its Delivery is completed by the submission.

**Footer (decision of 2026-12-03):** the footer appears on the list and Help screens, which do not belong
to a survey, so there is no country to name. A single text that denies ties to any government works for
every country and meets the Google Play policy (app with government information).

**Acceptance criterion:** outside Brazil, the Delivery does not show "Download .lia file"; it shows the submission to the
active organization.

## F-PAIS-005 — Out of scope

- Sampling rules, risk ranges or container types specific to other countries.
- Haiti and non-Spanish-speaking Caribbean countries.

## Pending

- **GADM license**: Cuba, El Salvador, Nicaragua, Panama and Uruguay come from GADM on HDX. HDX
  publishes them as CC BY-IGO, but the GADM terms allow only non-commercial use and restrict
  redistribution. Confirm before promoting the app in those countries, or switch to an official source.
- Accented names for Peru (official source: INEI/IGN of Peru).
- Review of the Spanish glossary (F-IDI-004) by people working in surveillance in those countries.
- Ask the Play Store commenter which form/method they use today.
