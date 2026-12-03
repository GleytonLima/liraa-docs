# ADR-0019: Publicar la documentación como sitio Docusaurus en GitHub Pages

- **Estado:** Aceptada
- **Fecha:** 2026-12-02
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

liraa-docs ([ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)) era solo Markdown, leído en
GitHub. Con 40 documentos, faltaban menú, búsqueda y diagramas dibujados: los `.puml` aparecían
como texto. La documentación de la calculadora ya es un sitio en GitHub Pages.

## Decisión

Un sitio **Docusaurus** en `site/`, publicado en **GitHub Pages**
(`https://gleytonlima.github.io/liraa-docs/`) en cada push a `main`:

- Los documentos **quedan donde están** (`specs/`, `adr/`, `ux/`, `sistema-oficial/`,
  `diagramas/`). El sitio solo los lee, y GitHub sigue mostrando todo como antes.
- Los `.md` se leen como Markdown común (`format: 'detect'`), sin MDX. Nada tiene que cambiar en la
  escritura: `<`, `{` y las tablas anchas funcionan.
- Los enlaces entre documentos apuntan a **archivos** (`../adr/README.md`), no a carpetas. Un enlace
  roto **hace fallar el build**, así que un enlace equivocado no llega al sitio.
- Las direcciones mantienen el número de la ADR (`/adr/0007-autenticacao-com-cognito`).
- Los diagramas PlantUML los dibuja el servidor público de PlantUML a partir del archivo actual
  (`![Título](arquivo.puml)`, plugin `site/plugins/remark-plantuml.js`).
- La búsqueda es local (`docusaurus-search-local`), sin servicio externo.

## Alternativas consideradas

- **Solo GitHub** — lo que había: sin búsqueda y sin diagramas dibujados.
- **Mover los documentos a `site/docs/`** — el layout por defecto de Docusaurus, pero rompería los
  enlaces que los otros repositorios hacen hacia aquí (AGENTS.md y comentarios en el código).
- **Docsify** — sin build y sin verificación de enlaces. Se usó para ver la documentación en la
  computadora antes de esta decisión.

## Consecuencias

- Un enlace roto pasa a impedir la publicación. Hoy eso es deseable.
- El sitio depende de Node y de un build (cerca de 1 minuto en el CI).
- Los diagramas PlantUML dependen del servidor público `plantuml.com` para aparecer. Los `.puml` ya
  son públicos en este repositorio.

## Referencias

- `site/docusaurus.config.js`, `site/sidebars.js`, `.github/workflows/site.yml`.
