# ADR-0007: Authentication with Amazon Cognito

- **Status:** Accepted
- **Date:** 2023–2024 (recorded on 2026-11-28)
- **Deciders:** Gleyton Lima
- **Type:** Retroactive
- **Supersedes:** Keycloak (`liraa-keycloak`, 2022)

## Context

The app only requires login to send data and for the administrative area. In the 2022 version,
authentication was done by a Keycloak that needed its own server. With the serverless backend
([ADR-0005](0005-backend-serverless-na-aws.md)), API Gateway already offers a native authorizer
for Cognito.

## Decision

Users are kept in an **Amazon Cognito** user pool with a hosted domain and login by username and
password or Google. The app uses OAuth 2.0 / OIDC with *authorization code* (`angular-oauth2-oidc`).
Permissions by groups: `user-group` (sends) and `admin-group` (lists and deletes submissions). New
users join without a group and an administrator adds them manually.

## Alternatives considered

- **Keep Keycloak** — requires an always-on server.
- **Firebase Auth** *(inferred)* — the app already uses Firebase Hosting, but API Gateway does not
  validate Firebase tokens natively.

## Consequences

- No identity server to maintain.
- User management through the AWS console, with no screen in the app.
- ~~The app still loads old Keycloak and Azure settings in `environment.ts`~~:
  removed on 2026-12-02.

## Update (2026-12-02): Google-only login

The groups gave way to organizations ([ADR-0018](0018-organizacoes-multi-tenant.md)), and login
became **Google only**:

- The pool no longer accepts sign-up with username and password (`allow_admin_create_user_only`).
  The client only offers Google, and the app goes straight to it (`identity_provider=Google`),
  without the Cognito choice screen.
- **Why:** password sign-up neither asked for nor confirmed the e-mail. Three people got stuck
  as "unconfirmed", unable to log in. Whoever logged in sometimes with Google, sometimes with a
  password, became two people, with separate organizations. All outside users (21 on 2026-12-02)
  already used Google.
- The sample users, which had passwords in the public repository, and the `user-group` and
  `admin-group` groups were deleted. The stuck accounts and the maintainer's extra accounts were
  also deleted.
- **Consequence:** whoever does not have a Google account cannot send. They can still use the app
  offline. If this need arises, going back requires confirming the e-mail at sign-up and merging
  accounts with the same e-mail (*pre sign-up* trigger).

## References

- `liraa-backend-serverless/infra/cognito.tf`, `liraa-app/src/environments/environment.ts`.
- TCC, section 2.3.7.
