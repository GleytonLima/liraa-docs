# ADR-0019: Publish the documentation as a Docusaurus site on GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-02
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

liraa-docs ([ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)) was only Markdown, read on
GitHub. With 40 documents, it lacked a menu, search and rendered diagrams: the `.puml` files showed
up as text. The calculator's documentation is already a site on GitHub Pages.

## Decision

A **Docusaurus** site in `site/`, published on **GitHub Pages**
(`https://gleytonlima.github.io/liraa-docs/`) on every push to `main`:

- The documents **stay where they are** (`specs/`, `adr/`, `ux/`, `sistema-oficial/`,
  `diagramas/`). The site only reads them, and GitHub keeps showing everything as before.
- The `.md` files are read as plain Markdown (`format: 'detect'`), without MDX. Nothing needs to
  change in the writing: `<`, `{` and wide tables work.
- Links between documents point to **files** (`../adr/README.md`), not to folders. A broken link
  **fails the build**, so a wrong link does not reach the site.
- The addresses keep the ADR number (`/adr/0007-autenticacao-com-cognito`).
- The PlantUML diagrams are drawn by the public PlantUML server from the current file
  (`![Título](arquivo.puml)`, plugin `site/plugins/remark-plantuml.js`).
- Search is local (`docusaurus-search-local`), with no external service.

## Alternatives considered

- **GitHub only** — what we had: no search and no rendered diagrams.
- **Move the documents to `site/docs/`** — Docusaurus' default layout, but it would break the
  links that the other repositories make to here (AGENTS.md and code comments).
- **Docsify** — no build and no link checking. It was used to view the documentation on the
  computer before this decision.

## Consequences

- A broken link now blocks publishing. Today this is desirable.
- The site depends on Node and a build (about 1 minute in CI).
- The PlantUML diagrams depend on the public `plantuml.com` server to show up. The `.puml` files
  are already public in this repository.

## References

- `site/docusaurus.config.js`, `site/sidebars.js`, `.github/workflows/site.yml`.
