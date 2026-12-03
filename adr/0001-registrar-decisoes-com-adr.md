# ADR-0001: Registrar decisões de arquitetura com ADRs

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O LIRAa nasceu como TCC da pós-graduação em Desenvolvimento Web Full Stack (PUC Minas, 2024).
As decisões de arquitetura estão espalhadas entre o texto do TCC, o código de sete repositórios
e a memória do autor. Ao retomar o projeto em 2026, vários "porquês" já não são óbvios — por
exemplo, por que existe uma primeira versão em Spring Boot + PostgreSQL + Keycloak (2022) que
foi abandonada em favor de uma arquitetura serverless (2024).

O projeto passará a ser desenvolvido com apoio de agentes de IA, que precisam de contexto
explícito e versionado para não reabrir decisões já tomadas.

## Decisão

Toda decisão que afete estrutura, tecnologia, integração externa ou regra de negócio relevante
será registrada como ADR em `liraa-docs/adr/`, numerada sequencialmente, no formato de
[0000-template.md](0000-template.md). Decisões anteriores a esta ADR serão registradas como
**retroativas**, com o contexto reconstruído a partir do TCC e do código, marcando o que for
inferido.

ADRs não são editadas depois de aceitas, exceto para mudar o status. Uma mudança de rumo gera
uma nova ADR que **substitui** a anterior.

## Alternativas consideradas

- **Manter as decisões só no TCC** — o documento é estático, não evolui com o código e não é
  lido por agentes nem por quem chega ao repositório.
- **Wiki do GitHub** — fica fora do versionamento junto com as specs e não aparece em PRs.

## Consequências

- Cada PR que muda arquitetura deve incluir ou referenciar uma ADR.
- O índice em [README.md](README.md) precisa ser mantido.
- Custo baixo: um arquivo markdown por decisão.

## Atualização (2026-12-02)

Além do status, uma ADR aceita pode receber no fim uma nota curta "Atualização (AAAA-MM-DD)"
quando parte dela fica desatualizada sem justificar uma nova ADR. O texto original não muda.

## Referências

- Michael Nygard, *Documenting Architecture Decisions* (2011).
- [ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)
