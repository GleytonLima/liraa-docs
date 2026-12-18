# Registros de Decisões de Arquitetura (ADR)

Cada decisão relevante é registrada num arquivo numerado, conforme [ADR-0001](0001-registrar-decisoes-com-adr.md).
Para criar uma nova, copie o [template](0000-template.md) com o próximo número.

ADRs **retroativas** registram decisões tomadas antes de 2026 (TCC e versão de 2022), com o
contexto reconstruído a partir do TCC e do código.

| ADR | Título | Status | Tipo |
|---|---|---|---|
| [0001](0001-registrar-decisoes-com-adr.md) | Registrar decisões de arquitetura com ADRs | Aceita | Nova |
| [0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md) | Usar o liraa-docs como hub de specs, regras e ADRs | Aceita | Nova |
| [0003](0003-app-ionic-angular-offline-first.md) | App em Ionic + Angular + Capacitor, offline-first | Aceita; substituída em parte por [0017](0017-android-como-twa.md) | Retroativa |
| [0004](0004-regras-de-calculo-em-biblioteca-separada.md) | Isolar as regras de cálculo numa biblioteca TypeScript | Aceita | Retroativa |
| [0005](0005-backend-serverless-na-aws.md) | Backend serverless na AWS no lugar de Spring Boot + PostgreSQL | Aceita | Retroativa |
| [0006](0006-mongodb-atlas-e-charts.md) | MongoDB Atlas como banco e MongoDB Charts para dashboards | Substituída por [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Retroativa |
| [0007](0007-autenticacao-com-cognito.md) | Autenticação com Amazon Cognito | Aceita | Retroativa |
| [0008](0008-complementar-conta-ovos-e-sistema-oficial.md) | Complementar o Conta Ovos e o Sistema LIRAa/LIA | **Proposta** | Nova |
| [0009](0009-sistema-oficial-como-oraculo-das-regras.md) | Usar o Sistema LIRAa/LIA oficial como referência das regras | Aceita | Nova |
| [0010](0010-desvios-intencionais-do-sistema-oficial.md) | Desvios intencionais em relação ao Sistema LIRAa/LIA oficial | Aceita | Nova |
| [0011](0011-pc-como-alvo-principal-pwa.md) | Navegador do PC como alvo principal, distribuído como PWA | Aceita | Nova |
| [0012](0012-padrao-digital-de-governo-sem-marca-govbr.md) | Seguir o Padrão Digital de Governo, sem usar a marca gov.br | Aceita | Nova |
| [0013](0013-mapa-de-risco-por-municipio.md) | Mapa de risco por município, sem mapa de quarteirões | Aceita | Nova |
| [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Trocar o MongoDB Atlas pelo Amazon DynamoDB | Aceita; chaves alteradas por [0018](0018-organizacoes-multi-tenant.md) | Nova |
| [0015](0015-idiomas-com-troca-em-tempo-de-execucao.md) | Oferecer português, espanhol e inglês com troca em tempo de execução | Aceita | Nova |
| [0016](0016-perfil-de-pais.md) | Escolher o país por um perfil, mantendo o método LIRAa explícito | Aceita | Nova |
| [0017](0017-android-como-twa.md) | Publicar o Android como TWA do PWA, no lugar do app Capacitor | Aceita | Nova |
| [0018](0018-organizacoes-multi-tenant.md) | Organizações self-service como inquilinos (multi-tenant) | Aceita | Nova |
| [0019](0019-site-da-documentacao-com-docusaurus.md) | Publicar a documentação como site Docusaurus no GitHub Pages | Aceita | Nova |
| [0020](0020-notificacoes-com-web-push.md) | Notificações com Web Push enviado pela AWS, sem Firebase Cloud Messaging | Aceita | Nova |
| [0021](0021-leitura-de-boletins-por-foto-sem-guardar-imagens.md) | Ler o boletim de campo por foto com o Amazon Bedrock, sem guardar as imagens | **Proposta** | Nova |
