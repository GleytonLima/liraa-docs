# ADR-0019: Publicar a documentação como site Docusaurus no GitHub Pages

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

A liraa-docs ([ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)) era só Markdown, lido no
GitHub. Com 40 documentos, faltavam menu, busca e diagramas desenhados: os `.puml` apareciam
como texto. A documentação da calculadora já é um site no GitHub Pages.

## Decisão

Um site **Docusaurus** em `site/`, publicado no **GitHub Pages**
(`https://gleytonlima.github.io/liraa-docs/`) a cada push na `main`:

- Os documentos **ficam onde estão** (`specs/`, `adr/`, `ux/`, `engenharia-reversa/`,
  `diagramas/`). O site só os lê, e o GitHub continua mostrando tudo como antes.
- Os `.md` são lidos como Markdown comum (`format: 'detect'`), sem MDX. Nada precisa mudar na
  escrita: `<`, `{` e tabelas largas funcionam.
- Links entre documentos apontam para **arquivos** (`../adr/README.md`), não para pastas. Link
  quebrado **falha o build**, então um link errado não chega ao site.
- Os endereços mantêm o número da ADR (`/adr/0007-autenticacao-com-cognito`).
- Os diagramas PlantUML são desenhados pelo servidor público do PlantUML a partir do arquivo atual
  (`![Título](arquivo.puml)`, plugin `site/plugins/remark-plantuml.js`).
- A busca é local (`docusaurus-search-local`), sem serviço externo.

## Alternativas consideradas

- **Só GitHub** — o que havia: sem busca e sem diagramas desenhados.
- **Mover os documentos para `site/docs/`** — o layout padrão do Docusaurus, mas quebraria os
  links que os outros repositórios fazem para cá (AGENTS.md e comentários no código).
- **Docsify** — sem build e sem checagem de links. Foi usado para olhar a documentação no
  computador antes desta decisão.

## Consequências

- Link quebrado passa a impedir a publicação. Hoje isso é desejável.
- O site depende de Node e de um build (cerca de 1 minuto no CI).
- Os diagramas PlantUML dependem do servidor público `plantuml.com` para aparecer. Os `.puml` já
  são públicos neste repositório.

## Referências

- `site/docusaurus.config.js`, `site/sidebars.js`, `.github/workflows/site.yml`.
