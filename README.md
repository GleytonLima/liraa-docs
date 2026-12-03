# LIRAa — Documentação

Hub de documentação do LIRAa App: especificações, regras de negócio, decisões de arquitetura e
diagramas de todos os repositórios do projeto (ver [ADR-0002](adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

O LIRAa App é uma versão web/mobile, offline-first, do Levantamento Rápido de Índices para
*Aedes aegypti* (LIRAa) e do Levantamento de Índice Amostral (LIA), hoje feitos no Sistema
LIRAa/LIA, um programa desktop do Ministério da Saúde. O projeto começou como TCC da
pós-graduação em Desenvolvimento Web Full Stack da PUC Minas (2024).

Também em site, com busca e diagramas: **https://gleytonlima.github.io/liraa-docs/**
([ADR-0019](adr/0019-site-da-documentacao-com-docusaurus.md)).

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| [`specs/`](specs/README.md) | Especificações e regras de negócio (`RN-*`). Fonte de verdade do comportamento. |
| [`adr/`](adr/README.md) | Decisões de arquitetura, incluindo as retroativas do TCC. |
| [`sistema-oficial/`](sistema-oficial/sistema-liraa-lia-desktop.md) | Estudo do Sistema LIRAa/LIA oficial: regras e evidências. |
| [`ux/`](ux/decisoes-de-experiencia.md) | [Decisões de experiência](ux/decisoes-de-experiencia.md): quem usa, princípios, volume real, decisões por tela e sistema visual. |
| [`diagramas/`](diagramas/README.md) | Diagramas PlantUML: C4 de contêineres, backend, casos de uso e classes da calculadora. |

## Repositórios

| Repositório | Papel | Situação |
|---|---|---|
| [liraa-calculadora-typescript](https://github.com/GleytonLima/liraa-calculadora-typescript) | Biblioteca de cálculo ([docs](https://gleytonlima.github.io/liraa-calculadora-typescript/)) | Ativo |
| [liraa-app](https://github.com/GleytonLima/liraa-app) | App Ionic + Angular | Ativo |
| [liraa-backend-serverless](https://github.com/GleytonLima/liraa-backend-serverless) | API, Lambdas e Terraform | Ativo |
| [liraa-docs](https://github.com/GleytonLima/liraa-docs) | Este repositório | Ativo |
| liraa-backend, liraa-keycloak, liraa-pgsync | Primeira versão (2022) | Descontinuado ([ADR-0005](adr/0005-backend-serverless-na-aws.md)) |

## Diagramas

Gerados com [PlantUML](http://www.plantuml.com/) e [Visual Paradigm](https://online.visual-paradigm.com/).
