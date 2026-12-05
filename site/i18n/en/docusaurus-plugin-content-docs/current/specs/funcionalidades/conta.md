# Feature: account and data deletion

- **Status:** Implemented on 2026-12-02 (F-CONTA-001 to 003).
- **Basis:** [ADR-0007](../../adr/0007-autenticacao-com-cognito.md) (Cognito); [submissions API](api-envios.md);
  [organizations](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [help](ajuda.md). Google Play requirement for apps that allow account creation: deletion inside the
  app and a web link to request deletion.

## Context

The app works without an account. The account (Cognito, Google only; [ADR-0007](../../adr/0007-autenticacao-com-cognito.md)) is only used to submit
surveys to the server and to join organizations. Personal data: name, email and the
Cognito identifier (`sub`), stored at login and in each submission (`dados_recebimento.usuario`).
The server logs keep none of this data ([error logging](registro-de-erros.md), F-LOG-001).

## F-CONTA-001 — Delete account

1. In the account menu (footer of the side menu), below "Sign out", the **Delete account** action (red).
2. Confirmation stating what happens: the account (email) is deleted; submissions stay on the dashboard,
   without name and email; surveys on the device do not change; it cannot be undone. Buttons "Cancel" and
   "Delete account".
3. Once confirmed, the app calls `DELETE /conta` (authenticated). The server:
   1. refuses with **409** and the `organizacoes` list (`[{id, nome}]`) if the person is the **only owner** of
      some organization (F-ORG-006): the app shows the names and asks to make someone else an owner or
      delete the organization first;
   2. removes the person from all organizations, revokes the invites they created (F-ORG-003) and
      removes their name from the scheduled notices they created (the notices stay valid);
   3. **anonymizes** the person's submissions: replaces `dados_recebimento.usuario` with
      `{ anonimizado: true, anonimizadoEm }` and keeps the indices (public health data of the municipality);
   4. deletes the notification subscriptions of the person's devices
      ([notifications](notificacoes.md), F-NOT-005);
   5. **deletes** the Cognito user (`AdminDeleteUser`, with the token's `cognito:username`).
   The id comes from the token, never from the request: each person can only delete their own account. In this order, a failure
   midway can be retried without leaving personal data behind.
4. On success, the app clears the session on this device and shows "Account deleted". On error, it warns and the
   account remains.

**Acceptance criteria**

1. An agent deletes their own account; afterwards, their submissions appear on the
   dashboard without name and email, and logging in with the same Google account creates a new user.
2. Canceling the confirmation does not call the server.
3. The only owner of an organization receives the list of organizations and the account remains; after
   making someone else an owner (or deleting the organization), deletion works.

## F-CONTA-002 — Deletion page on the web

`https://liraa.maolabs.com.br/ajuda/excluir-conta` (Help article, pt/es/en) explains the path
inside the app, what is deleted and what remains. Those who cannot sign in request it by email to
**gleyton.dev@gmail.com**, with the account email; the request is handled within **30 days** (manually: the
same anonymization and deletion in Cognito). This is the link given to Google Play.

## F-CONTA-003 — Version visible in the menu

The side menu footer shows the site version, with or without login, in small text below the
account: **Version AAAA.MM.DD (commit)**, for example `Versão 2026.12.02 (a50d10a)`. Date and commit
are written at deploy build time (Firebase Hosting). Therefore the version changes with each site
release, which is what reaches Android through the TWA ([ADR-0017](../../adr/0017-android-como-twa.md)). The
package number on Play (`versionName`) does not appear here. In development, `Versão dev` appears.
It serves support: whoever reports a problem says which version they see.

## Data safety (Google Play)

Collected, optional, encrypted in transit and not shared: name, email, user IDs
(App functionality; Account management) and "other user-generated content", the submissions
(App functionality). The app has no analytics, ads or crash reporting.
