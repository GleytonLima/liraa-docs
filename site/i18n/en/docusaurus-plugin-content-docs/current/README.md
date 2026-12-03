# LIRAa — Documentation

Documentation hub for the LIRAa App: specifications, business rules, architecture decisions and
diagrams for all of the project's repositories (see [ADR-0002](adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

The LIRAa App is a web/mobile, offline-first version of the Rapid Survey of Indices for
*Aedes aegypti* (LIRAa) and of the Sample Index Survey (LIA), which today are done in the Sistema
LIRAa/LIA, a desktop program from the Brazilian Ministry of Health. The project started as the final
paper (TCC) of the Full Stack Web Development graduate program at PUC Minas (2024).

Also available as a site, with search and diagrams: **https://gleytonlima.github.io/liraa-docs/**
([ADR-0019](adr/0019-site-da-documentacao-com-docusaurus.md)).

## Where everything is

| Folder | Contents |
|---|---|
| [`specs/`](specs/README.md) | Specifications and business rules (`RN-*`). Source of truth for behavior. |
| [`adr/`](adr/README.md) | Architecture decisions, including the retroactive ones from the TCC. |
| [`sistema-oficial/`](sistema-oficial/sistema-liraa-lia-desktop.md) | Study of the official Sistema LIRAa/LIA: rules and evidence. |
| [`ux/`](ux/decisoes-de-experiencia.md) | [Experience decisions](ux/decisoes-de-experiencia.md): who uses it, principles, real volume, per-screen decisions and visual system. |
| [`diagramas/`](diagramas/README.md) | PlantUML diagrams: C4 containers, backend, use cases and calculator classes. |

## Repositories

| Repository | Role | Status |
|---|---|---|
| [liraa-calculadora-typescript](https://github.com/GleytonLima/liraa-calculadora-typescript) | Calculation library ([docs](https://gleytonlima.github.io/liraa-calculadora-typescript/)) | Active |
| [liraa-app](https://github.com/GleytonLima/liraa-app) | Ionic + Angular app | Active |
| [liraa-backend-serverless](https://github.com/GleytonLima/liraa-backend-serverless) | API, Lambdas and Terraform | Active |
| [liraa-docs](https://github.com/GleytonLima/liraa-docs) | This repository | Active |
| liraa-backend, liraa-keycloak, liraa-pgsync | First version (2022) | Discontinued ([ADR-0005](adr/0005-backend-serverless-na-aws.md)) |

## Diagrams

Generated with [PlantUML](http://www.plantuml.com/).
