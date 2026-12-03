# ADR-0012: Follow the Padrão Digital de Governo, without using the gov.br brand

- **Status:** Accepted
- **Date:** 2026-11-28
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

The app may be used by health departments across the country. The main users (municipal
coordinators, see [ADR-0011](0011-pc-como-alvo-principal-pwa.md)) already use public systems in the
**Padrão Digital de Governo** (gov.br Design System), maintained by the Secretaria de Governo
Digital. The standard brings typography (Rawline), colors, spacing and components designed for
accessibility in public services. When presenting version 4.0, the Secretaria de Governo Digital
mentioned the possibility of adoption by states and municipalities.

At the same time:

- the *Manual da marca gov.br* forbids creating brands of the gov.br family without authorization
  from the Secretaria de Governo Digital;
- Portaria SECOM-MCOM nº 7.508/2022 governs the standard for bodies and entities of the federal
  Executive branch;
- the LIRAa App **is not** an official Ministry of Health system. Using the brand, the gov.br bar
  or the look of a federal service would lead the user to believe it is, in a system that
  generates data delivered to the state health departments.

## Decision

1. The app adopts the **visual foundations of the Padrão Digital de Governo**: typography, palette,
   spacing, radii, focus states and component patterns (buttons, fields, messages), applied as a
   theme of the Ionic components via CSS variables.
2. The app **does not use** the gov.br brand, the gov.br bar, coats of arms, or the name or
   identity of the Ministry of Health. It keeps its own name and symbol ("LIRAa").
3. The app states in the footer and in the help that it **is not an official system** of the
   Ministry of Health.
4. The gov.br brand and the identity of a government body only come in if a public body adopts the
   app officially, with a new ADR and authorization from whoever holds the right.
5. Before including code packages from the design system (CSS or components), check the license.

## Alternatives considered

- **Own visual identity** (first version of the prototypes) — it works, but is less familiar
  to public servants and requires building from scratch what the standard already solves.
- **Full standard with the gov.br brand** — forbidden without authorization and misleading for an
  unofficial app.
- **Replace the Ionic components with the design system's official components** — two component
  kits in the same app raise the cost; reassess component by component after the theme.

## Consequences

- The theme lives in a single variables file in `liraa-app`; changing identity in the future is
  cheap.
- The Rawline font must be served by the app itself (offline PWA). In the prototypes, Raleway
  with lining figures was used, which is the basis of Rawline.
- The "unofficial" notice becomes an interface requirement.
- The prototypes have two versions for comparison: own identity and Padrão Digital.

## References

- Padrões digitais — https://www.gov.br/governodigital/pt-br/padroes-digitais
- Manual da marca gov.br — https://www.gov.br/governodigital/pt-br/legislacao/gov-br/govbr-manualmarca.pdf
- Design System 4.0 (Serpro) — https://www.serpro.gov.br/menu/noticias/noticias-2024/design-system-4.0
- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
