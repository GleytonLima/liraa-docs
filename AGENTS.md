# AGENTS.md — liraa-docs

Este é o **hub de documentação** do LIRAa App ([ADR-0002](adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).
Os repositórios de código (`liraa-calculadora-typescript`, `liraa-app`,
`liraa-backend-serverless`) ficam na mesma pasta-mãe e apontam para cá.

## O que fica onde

- `specs/` — fonte de verdade do comportamento. Leia `specs/README.md` antes de editar.
- `adr/` — decisões de arquitetura. Leia `adr/README.md`.
- `sistema-oficial/` — estudo e evidências do Sistema LIRAa/LIA oficial.
- `diagramas/` — PlantUML. No site, `![Título](arquivo.puml)` desenha o diagrama.
- `site/` — site Docusaurus ([ADR-0019](adr/0019-site-da-documentacao-com-docusaurus.md)), publicado no
  GitHub Pages a cada push. Ele só lê as pastas acima. Para ver no computador:
  `cd site && npm ci && npm start`. Links entre documentos apontam para arquivos `.md`, nunca para
  pastas: link quebrado falha o build.
- `site/i18n/{es,en}/docusaurus-plugin-content-docs/current/` — traduções do site, com os mesmos
  caminhos do original. O português é a fonte: ao mudar uma página, atualize as traduções no mesmo
  commit (página sem tradução aparece em português). Links e âncoras ficam iguais ao original.

## Regras de trabalho

- Regras de negócio têm ID `RN-<ÁREA>-NNN`. IDs nunca são reaproveitados; regra que deixa de valer
  é marcada como revogada, com o motivo.
- Toda regra traz fonte e grau de certeza (*confirmado* ou *provável*). Não apresente como
  confirmado o que foi inferido.
- ADRs aceitas não são reescritas: só mudam o status ou ganham no fim uma nota datada
  "Atualização (AAAA-MM-DD)". Mudança de rumo = nova ADR que substitui a
  anterior. Use `adr/0000-template.md` e atualize o índice em `adr/README.md`.
- ADRs retroativas marcam com *(inferido)* o que não está documentado em nenhuma fonte.
- Não versione aqui o executável, o banco ou os PDFs oficiais; só a documentação extraída deles.
- Escreva em português.
