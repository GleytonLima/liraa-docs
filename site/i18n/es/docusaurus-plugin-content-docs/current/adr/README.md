# Registros de Decisiones de Arquitectura (ADR)

Cada decisión relevante se registra en un archivo numerado, según [ADR-0001](0001-registrar-decisoes-com-adr.md).
Para crear una nueva, copie la [plantilla](0000-template.md) con el número siguiente.

Las ADR **retroactivas** registran decisiones tomadas antes de 2026 (TCC y versión de 2022), con el
contexto reconstruido a partir del TCC y del código.

| ADR | Título | Estado | Tipo |
|---|---|---|---|
| [0001](0001-registrar-decisoes-com-adr.md) | Registrar decisiones de arquitectura con ADR | Aceptada | Nueva |
| [0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md) | Usar liraa-docs como hub de specs, reglas y ADR | Aceptada | Nueva |
| [0003](0003-app-ionic-angular-offline-first.md) | App en Ionic + Angular + Capacitor, offline-first | Aceptada; sustituida en parte por [0017](0017-android-como-twa.md) | Retroactiva |
| [0004](0004-regras-de-calculo-em-biblioteca-separada.md) | Aislar las reglas de cálculo en una biblioteca TypeScript | Aceptada | Retroactiva |
| [0005](0005-backend-serverless-na-aws.md) | Backend serverless en AWS en lugar de Spring Boot + PostgreSQL | Aceptada | Retroactiva |
| [0006](0006-mongodb-atlas-e-charts.md) | MongoDB Atlas como base de datos y MongoDB Charts para dashboards | Sustituida por [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Retroactiva |
| [0007](0007-autenticacao-com-cognito.md) | Autenticación con Amazon Cognito | Aceptada | Retroactiva |
| [0008](0008-complementar-conta-ovos-e-sistema-oficial.md) | Complementar Conta Ovos y el Sistema LIRAa/LIA | **Propuesta** | Nueva |
| [0009](0009-sistema-oficial-como-oraculo-das-regras.md) | Usar el Sistema LIRAa/LIA oficial como referencia de las reglas | Aceptada | Nueva |
| [0010](0010-desvios-intencionais-do-sistema-oficial.md) | Desvíos intencionales respecto al Sistema LIRAa/LIA oficial | Aceptada | Nueva |
| [0011](0011-pc-como-alvo-principal-pwa.md) | Navegador de la PC como objetivo principal, distribuido como PWA | Aceptada | Nueva |
| [0012](0012-padrao-digital-de-governo-sem-marca-govbr.md) | Seguir el Padrão Digital de Governo, sin usar la marca gov.br | Aceptada | Nueva |
| [0013](0013-mapa-de-risco-por-municipio.md) | Mapa de riesgo por municipio, sin mapa de manzanas | Aceptada | Nueva |
| [0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md) | Cambiar MongoDB Atlas por Amazon DynamoDB | Aceptada; claves modificadas por [0018](0018-organizacoes-multi-tenant.md) | Nueva |
| [0015](0015-idiomas-com-troca-em-tempo-de-execucao.md) | Ofrecer portugués, español e inglés con cambio en tiempo de ejecución | Aceptada | Nueva |
| [0016](0016-perfil-de-pais.md) | Elegir el país mediante un perfil, manteniendo explícito el método LIRAa | Aceptada | Nueva |
| [0017](0017-android-como-twa.md) | Publicar Android como TWA de la PWA, en lugar de la app Capacitor | Aceptada | Nueva |
| [0018](0018-organizacoes-multi-tenant.md) | Organizaciones self-service como inquilinos (multi-tenant) | Aceptada | Nueva |
| [0019](0019-site-da-documentacao-com-docusaurus.md) | Publicar la documentación como sitio Docusaurus en GitHub Pages | Aceptada | Nueva |
| [0020](0020-notificacoes-com-web-push.md) | Notificaciones con Web Push enviado por AWS, sin Firebase Cloud Messaging | Aceptada | Nueva |
| [0021](0021-leitura-de-boletins-por-foto-sem-guardar-imagens.md) | Leer el boletín de campo por foto con Amazon Bedrock, sin guardar las imágenes | **Propuesta** | Nueva |
