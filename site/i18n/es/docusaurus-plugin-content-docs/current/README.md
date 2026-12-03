# LIRAa — Documentación

Hub de documentación de LIRAa App: especificaciones, reglas de negocio, decisiones de arquitectura y
diagramas de todos los repositorios del proyecto (ver [ADR-0002](adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

LIRAa App es una versión web/móvil, offline-first, del Levantamiento Rápido de Índices para
*Aedes aegypti* (LIRAa) y del Levantamiento de Índice Muestral (LIA), que hoy se hacen en el Sistema
LIRAa/LIA, un programa de escritorio del Ministerio de Salud de Brasil. El proyecto empezó como TCC
del posgrado en Desarrollo Web Full Stack de la PUC Minas (2024).

También como sitio, con búsqueda y diagramas: **https://gleytonlima.github.io/liraa-docs/**
([ADR-0019](adr/0019-site-da-documentacao-com-docusaurus.md)).

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| [`specs/`](specs/README.md) | Especificaciones y reglas de negocio (`RN-*`). Fuente de verdad del comportamiento. |
| [`adr/`](adr/README.md) | Decisiones de arquitectura, incluidas las retroactivas del TCC. |
| [`sistema-oficial/`](sistema-oficial/sistema-liraa-lia-desktop.md) | Estudio del Sistema LIRAa/LIA oficial: reglas y evidencias. |
| [`ux/`](ux/decisoes-de-experiencia.md) | [Decisiones de experiencia](ux/decisoes-de-experiencia.md): quién lo usa, principios, volumen real, decisiones por pantalla y sistema visual. |
| [`diagramas/`](diagramas/README.md) | Diagramas PlantUML: C4 de contenedores, backend, casos de uso y clases de la calculadora. |

## Repositorios

| Repositorio | Rol | Situación |
|---|---|---|
| [liraa-calculadora-typescript](https://github.com/GleytonLima/liraa-calculadora-typescript) | Biblioteca de cálculo ([docs](https://gleytonlima.github.io/liraa-calculadora-typescript/)) | Activo |
| [liraa-app](https://github.com/GleytonLima/liraa-app) | App Ionic + Angular | Activo |
| [liraa-backend-serverless](https://github.com/GleytonLima/liraa-backend-serverless) | API, Lambdas y Terraform | Activo |
| [liraa-docs](https://github.com/GleytonLima/liraa-docs) | Este repositorio | Activo |
| liraa-backend, liraa-keycloak, liraa-pgsync | Primera versión (2022) | Descontinuado ([ADR-0005](adr/0005-backend-serverless-na-aws.md)) |

## Diagramas

Generados con [PlantUML](http://www.plantuml.com/).
