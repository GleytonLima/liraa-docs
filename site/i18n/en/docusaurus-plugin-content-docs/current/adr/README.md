# Architecture Decision Records (ADR)

Each relevant decision is recorded in a numbered file, as per [ADR-0001](0001-registrar-decisoes-com-adr.md).
To create a new one, copy the [template](0000-template.md) with the next number.

**Retroactive** ADRs record decisions made before 2026 (TCC and the 2022 version), with the
context rebuilt from the TCC and the code.

| ADR | Title | Status | Type |
|---|---|---|---|
| [0001](0001-registrar-decisoes-com-adr.md) | Record architecture decisions with ADRs | Accepted | New |
| [0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md) | Use liraa-docs as the hub for specs, rules and ADRs | Accepted | New |
| [0003](0003-app-ionic-angular-offline-first.md) | App in Ionic + Angular + Capacitor, offline-first | Accepted; partly superseded by [0017](0017-android-como-twa.md) | Retroactive |
| [0004](0004-regras-de-calculo-em-biblioteca-separada.md) | Isolate the calculation rules in a TypeScript library | Accepted | Retroactive |
| [0005](0005-backend-serverless-na-aws.md) | Serverless backend on AWS instead of Spring Boot + PostgreSQL | Accepted | Retroactive |
| [0006](0006-mongodb-atlas-e-charts.md) | MongoDB Atlas as database and MongoDB Charts for dashboards | Superseded by [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Retroactive |
| [0007](0007-autenticacao-com-cognito.md) | Authentication with Amazon Cognito | Accepted | Retroactive |
| [0008](0008-complementar-conta-ovos-e-sistema-oficial.md) | Complement Conta Ovos and the Sistema LIRAa/LIA | **Proposed** | New |
| [0009](0009-sistema-oficial-como-oraculo-das-regras.md) | Use the official Sistema LIRAa/LIA as the reference for the rules | Accepted | New |
| [0010](0010-desvios-intencionais-do-sistema-oficial.md) | Intentional deviations from the official Sistema LIRAa/LIA | Accepted | New |
| [0011](0011-pc-como-alvo-principal-pwa.md) | PC browser as the main target, distributed as a PWA | Accepted | New |
| [0012](0012-padrao-digital-de-governo-sem-marca-govbr.md) | Follow the Padrão Digital de Governo, without using the gov.br brand | Accepted | New |
| [0013](0013-mapa-de-risco-por-municipio.md) | Risk map by municipality, without a block map | Accepted | New |
| [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Replace MongoDB Atlas with Amazon DynamoDB | Accepted; keys changed by [0018](0018-organizacoes-multi-tenant.md) | New |
| [0015](0015-idiomas-com-troca-em-tempo-de-execucao.md) | Offer Portuguese, Spanish and English with runtime switching | Accepted | New |
| [0016](0016-perfil-de-pais.md) | Choose the country through a profile, keeping the LIRAa method explicit | Accepted | New |
| [0017](0017-android-como-twa.md) | Publish Android as a TWA of the PWA, instead of the Capacitor app | Accepted | New |
| [0018](0018-organizacoes-multi-tenant.md) | Self-service organizations as tenants (multi-tenant) | Accepted | New |
| [0019](0019-site-da-documentacao-com-docusaurus.md) | Publish the documentation as a Docusaurus site on GitHub Pages | Accepted | New |
| [0020](0020-notificacoes-com-web-push.md) | Notifications with Web Push sent from AWS, without Firebase Cloud Messaging | Accepted | New |
| [0021](0021-leitura-de-boletins-por-foto-sem-guardar-imagens.md) | Read the field form from a photo with Amazon Bedrock, without storing the images | **Proposed** | New |
