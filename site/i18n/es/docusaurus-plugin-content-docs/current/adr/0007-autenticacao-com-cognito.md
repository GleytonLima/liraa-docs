# ADR-0007: Autenticación con Amazon Cognito

- **Estado:** Aceptada
- **Fecha:** 2023–2024 (registrada el 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroactiva
- **Sustituye:** Keycloak (`liraa-keycloak`, 2022)

## Contexto

La app solo exige inicio de sesión para enviar datos y para el área administrativa. En la versión de 2022 la
autenticación la hacía un Keycloak que necesitaba servidor propio. Con el backend serverless
([ADR-0005](0005-backend-serverless-na-aws.md)), API Gateway ya ofrece un autorizador nativo para
Cognito.

## Decisión

Los usuarios quedan en un user pool de **Amazon Cognito** con dominio alojado e inicio de sesión con usuario y
contraseña o Google. La app usa OAuth 2.0 / OIDC con *authorization code* (`angular-oauth2-oidc`).
Permisos por grupos: `user-group` (envía) y `admin-group` (lista y elimina envíos). Los nuevos
usuarios entran sin grupo y un administrador los incluye manualmente.

## Alternativas consideradas

- **Mantener Keycloak** — exige un servidor siempre encendido.
- **Firebase Auth** *(inferido)* — la app ya usa Firebase Hosting, pero API Gateway no valida
  tokens de Firebase de forma nativa.

## Consecuencias

- Sin servidor de identidad que mantener.
- Gestión de usuarios por la consola de AWS, sin pantalla en la app.
- ~~La app todavía carga configuraciones antiguas de Keycloak y Azure en `environment.ts`~~:
  eliminadas el 2026-12-02.

## Actualización (2026-12-02): inicio de sesión solo con Google

Los grupos dieron lugar a las organizaciones ([ADR-0018](0018-organizacoes-multi-tenant.md)), y el inicio de sesión
pasó a ser **solo con Google**:

- El pool ya no acepta registro con usuario y contraseña (`allow_admin_create_user_only`). El client
  solo ofrece Google, y la app va directo a él (`identity_provider=Google`), sin la pantalla de
  elección de Cognito.
- **Por qué:** el registro con contraseña no pedía ni confirmaba el correo electrónico. Tres personas quedaron atrapadas
  como "no confirmadas", sin poder entrar. Quien entraba a veces con Google y a veces con contraseña se convertía en
  dos personas, con organizaciones separadas. Todos los usuarios externos (21 al 2026-12-02) ya usaban
  Google.
- Los usuarios de ejemplo, que tenían contraseñas en el repositorio público, y los grupos `user-group` y
  `admin-group` fueron borrados. Las cuentas atrapadas y las cuentas extra del mantenedor también fueron
  borradas.
- **Consecuencia:** quien no tiene cuenta de Google no puede enviar. Sigue pudiendo usar la app
  offline. Si aparece esa necesidad, volver atrás exige confirmar el correo en el registro y unir las
  cuentas del mismo correo (disparador *pre sign-up*).

## Referencias

- `liraa-backend-serverless/infra/cognito.tf`, `liraa-app/src/environments/environment.ts`.
- TCC, sección 2.3.7.
