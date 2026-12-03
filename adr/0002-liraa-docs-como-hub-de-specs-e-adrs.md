# ADR-0002: Usar o liraa-docs como hub de specs, regras de negócio e ADRs

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O projeto é dividido em repositórios independentes:

| Repositório | Papel |
|---|---|
| `liraa-calculadora-typescript` | Biblioteca de cálculo (plano amostral, sorteio, índices) |
| `liraa-app` | SPA/app Ionic + Angular |
| `liraa-backend-serverless` | API, Lambdas e infraestrutura (Terraform) |
| `liraa-docs` | Documentação e diagramas |
| `liraa-backend`, `liraa-keycloak`, `liraa-pgsync` | Primeira versão (2022), descontinuada |

As regras de negócio do LIRAa/LIA (por exemplo, quando fazer LIA, tamanho da amostra, faixas de
risco, formato do arquivo `.lira`) são usadas por mais de um repositório: a calculadora implementa,
o app exibe e o backend valida. Adotaremos uma abordagem de **Spec-Driven Development**, em que a
especificação é escrita antes do código e serve de fonte de verdade para pessoas e agentes de IA.

## Decisão

O repositório `liraa-docs` passa a ser a **fonte única** de:

- `specs/` — especificações de domínio e de funcionalidades, com regras identificadas
  (`RN-<ÁREA>-NNN`);
- `adr/` — registros de decisões de arquitetura;
- `sistema-oficial/` — evidências extraídas do Sistema LIRAa/LIA oficial;
- `diagramas/` — diagramas PlantUML (já existentes).

Os repositórios de código referenciam as regras pelos IDs (em testes, comentários e PRs) e
terão um `CLAUDE.md` apontando para este repositório.

## Alternativas consideradas

- **Monorepo** — specs e código lado a lado é o arranjo ideal para SDD, mas exige migrar
  histórico e os pipelines de CI (Firebase Hosting e deploy AWS). Pode ser reavaliado em ADR futura.
- **Specs em cada repositório** — as regras compartilhadas acabariam duplicadas ou
  divergentes entre calculadora, app e backend.

## Consequências

- Mudança de regra = PR no `liraa-docs` primeiro, depois nos repositórios de código.
- Risco de a spec e o código divergirem; mitigado pelos testes da calculadora citando os IDs das
  regras.
- Agentes que trabalham num repositório de código precisam ler o `liraa-docs` (instrução no
  `CLAUDE.md` de cada repo).

## Atualização (2026-12-02)

Cada repositório de código aponta para cá pelo `AGENTS.md`, não por `CLAUDE.md`. A documentação
também é publicada como site Docusaurus ([ADR-0019](0019-site-da-documentacao-com-docusaurus.md)).

## Referências

- [specs/README.md](../specs/README.md)
- [ADR-0001](0001-registrar-decisoes-com-adr.md)
