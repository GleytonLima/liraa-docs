# ADR-0004: Isolar as regras de cálculo numa biblioteca TypeScript

- **Status:** Aceita
- **Data:** 2023 (registrada em 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroativa

## Contexto

Os cálculos do LIRAa (tamanho da amostra, sorteio de quarteirões, IIP, IB, ITR, classificação de
risco) são a parte mais crítica do sistema e não estão totalmente descritos no Manual do LIRAa
(2013). Eles precisam ser testados isoladamente e podem ser usados tanto no app quanto no backend.

## Decisão

As regras de cálculo vivem no pacote `liraa-calculadora-typescript`, publicado no npm e consumido
pelo `liraa-app` como dependência versionada. A documentação da API é gerada com TypeDoc e
publicada no GitHub Pages.

## Alternativas consideradas

*(inferido)*

- **Cálculo dentro do app** — impediria reuso no backend e misturaria regra com interface.
- **Cálculo só no backend** — quebraria o uso offline (ver [ADR-0003](0003-app-ionic-angular-offline-first.md)).

## Consequências

- As regras podem ser testadas com testes unitários sem interface.
- Toda mudança de regra exige publicar nova versão da biblioteca e atualizar o app.
- O backend (`liraa-backend-serverless`) hoje **não** usa a biblioteca: valida o payload com
  JSON Schema e confia nos índices já calculados no cliente.
- A biblioteca passa a ser a implementação de referência das regras `RN-*` (ver
  [specs](../specs/README.md)).

## Referências

- https://github.com/GleytonLima/liraa-calculadora-typescript
- TCC, seção 2.1.5.
