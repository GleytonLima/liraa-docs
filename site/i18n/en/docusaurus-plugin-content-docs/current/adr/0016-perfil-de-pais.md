# ADR-0016: Choose the country through a profile, keeping the LIRAa method explicit

- **Status:** Accepted
- **Date:** 2026-12-01
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

A Play Store review asked whether the app works for Honduras. The app already speaks Spanish and
English ([ADR-0015](0015-idiomas-com-troca-em-tempo-de-execucao.md)), but the rest is Brazilian:

- **method**: LIRAa and LIA are a methodology of the Brazilian Ministry of Health (sample by
  strata, block draw, LIA below 2,000 properties, containers A1 to E, risk ranges by IIP);
- **territory**: IBGE municipalities and UFs;
- **delivery**: `.lira`/`.lia` files of the official Brazilian program;
- **server**: the submissions dashboard is organized by IBGE municipality ([submissions API](../specs/funcionalidades/api-envios.md)).

Honduras' Integrated Arbovirus Management Strategy 2026 (PAHO/SESAL) **does not define** indices,
risk thresholds, sampling method or container types. It states that the current entomological
surveillance guidelines are outdated and that the sampling units and intervention thresholds will be
redefined (pp. 67–68); the new model will be proposed by PAHO and adjusted by the country (table 18).
In other words: today there is no official Honduran rule to implement.

## Decision

The app will have a **country profile**, chosen in the survey registration, that decides what
belongs to the country: territorial division and codes, official delivery file, body cited in the
footer and whether sending to the server is available. We will start with **Brazil** and
**Honduras**.

The **method remains the Brazilian LIRAa/LIA in both profiles**, and the app states this in no
uncertain terms when the country is not Brazil ("LIRAa method — Brazilian Ministry of Health"). The
method's rules (risk ranges, container types, sampling) are isolated in the calculator, ready to
become profile parameters when a country publishes its own — which, for Honduras, depends on the
redesign planned in the EGI.

## Alternatives considered

- **Only translate and let the user type a free-text municipality**: quick, but without official
  codes the survey does not cross with any of the country's data, and hiding that the method is
  Brazilian could mislead.
- **Implement a "Honduras method" right away**: there is no published standard to follow; it would
  mean inventing public health rules.
- **Wait for the Honduran standard**: leaves those who already asked without an answer, while LIRAa
  can be useful as a support tool in the meantime, as long as it is identified.

## Consequences

- Positive: people in Honduras can already use the app with their own municipalities; nothing
  changes for Brazil; the profile is the right place for each country's rules in the future.
- Negative / costs: a list of Honduran departments and municipalities to maintain; sending to the
  server stays Brazil-only until the dashboard accepts other countries; the glossary (F-IDI-004)
  needs review by someone from Honduras.
- Risks: someone may take the Brazilian indices and ranges as a Honduran standard — that is why
  the method notice is mandatory and cannot be hidden.

## Update (2026-12-02)

The profile covers 19 Latin American countries (OCHA COD-AB lists). With organizations
([ADR-0018](0018-organizacoes-multi-tenant.md)), sending to the server applies to all countries; the
`.lira`/`.lia` file remains Brazil-only.

## References

- Spec: [country profile](../specs/funcionalidades/perfil-pais.md).
- EGI-Arbovírus Honduras 2026: https://www.paho.org/sites/default/files/2026/08/egi-arbovirushonduras2026.pdf
- LIRAa Manual (Brazilian Ministry of Health, 2013).
