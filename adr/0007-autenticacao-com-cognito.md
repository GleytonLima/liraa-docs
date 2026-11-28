# ADR-0007: Autenticação com Amazon Cognito

- **Status:** Aceita
- **Data:** 2023–2024 (registrada em 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroativa
- **Substitui:** Keycloak (`liraa-keycloak`, 2022)

## Contexto

O app só exige login para enviar dados e para a área administrativa. Na versão de 2022 a
autenticação era feita por um Keycloak que precisava de servidor próprio. Com o backend serverless
([ADR-0005](0005-backend-serverless-na-aws.md)), o API Gateway já oferece autorizador nativo para
o Cognito.

## Decisão

Os usuários ficam num user pool do **Amazon Cognito** com domínio hospedado e login por usuário e
senha ou Google. O app usa OAuth 2.0 / OIDC com *authorization code* (`angular-oauth2-oidc`).
Permissões por grupos: `user-group` (envia) e `admin-group` (lista e exclui envios). Novos
usuários entram sem grupo e um administrador os inclui manualmente.

## Alternativas consideradas

- **Manter Keycloak** — exige servidor sempre ligado.
- **Firebase Auth** *(inferido)* — o app já usa Firebase Hosting, mas o API Gateway não valida
  tokens do Firebase nativamente.

## Consequências

- Sem servidor de identidade para manter.
- Gestão de usuários pelo console da AWS, sem tela no app.
- O app ainda carrega configurações antigas de Keycloak e Azure em `environment.ts`, que devem
  ser removidas.

## Referências

- `liraa-backend-serverless/infra/cognito.tf`, `liraa-app/src/environments/environment.ts`.
- TCC, seção 2.3.7.
