# ADR-0020: Notifications with Web Push sent from AWS, without Firebase Cloud Messaging

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

The owner and the manager of an organization ([ADR-0018](0018-organizacoes-multi-tenant.md)) only
find out that someone joined through the invite or that a municipality submitted the survey when
they open the app. And they have no way to call the team (cycle start, meeting, deadline) through
LIRAa. Notifications on the device, including scheduled ones, solve this.

The app is a PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)) and, on Android, a TWA that opens
the site in Chrome ([ADR-0017](0017-android-como-twa.md)). In both cases, the notification arrives
through the site's service worker, which the app already has (`ngsw-worker.js`). What changes is
**who sends** the notification to the browser's push service.

## Decision

1. The server sends the notifications through **standard Web Push** (RFC 8030, with VAPID keys,
   RFC 8292), from a Lambda, with the `web-push` library. We do not use Firebase Cloud Messaging.
2. The app uses Angular's `SwPush` (the same service worker as today) to ask for permission and
   create the subscription. The subscription (endpoint and keys) is stored in DynamoDB, linked to
   the person.
3. The VAPID private key lives in a GitHub secret and reaches the Lambda through a Terraform
   variable, like the other secrets; the public key goes into the app build.
4. Scheduled notifications are stored in DynamoDB, indexed by time (every 15 minutes), and a Lambda
   triggered by EventBridge every 15 minutes sends the ones due. We ruled out one EventBridge
   Scheduler schedule per notification: more permissions and one resource per notification to create
   and delete, for a minute-level precision that a team notification does not need.
5. In the TWA, we turn on Android Browser Helper's **notification delegation**: the notification
   shows up as coming from LIRAa, with the app icon, and Android 13+ asks for the
   `POST_NOTIFICATIONS` permission on behalf of the app. This requires a new package on Play.

## Alternatives considered

- **Firebase Cloud Messaging**: works on the web and in the TWA, but adds a Firebase messaging
  project, the SDK in the app (which has its own service worker and clashes with Angular's) and a
  Google service account in AWS. It only pays off with a native app, which we do not have.
- **Amazon SNS mobile push**: talks to FCM and APNs, not to browsers' Web Push.
- **Email (Amazon SES)**: reaches people who have not installed the app, but requires getting SES
  approved and arrives mixed into the inbox; ADR-0018 already ruled it out for invites.
- **Notification scheduled only on the device**: browsers do not guarantee waking up a closed app on a
  given date; without a server, the reminder fails exactly when it is needed.

## Consequences

- Positive: everything stays in AWS and in the service worker that already exists; no new SDK or
  new account; the same code serves the PC, the TWA and Android without installation.
- Negative / costs: a subscriptions table to maintain (expired subscriptions return 404/410 and are
  deleted); the VAPID key cannot be changed without losing all subscriptions; a new package on Play
  for the delegation.
- Risks: on iPhone, only people who added the site to the home screen receive notifications
  (iOS 16.4+); on the PC, only with the browser open or in the background. The notification is a
  complement: nothing depends on it alone.

## References

- Spec: [notifications](../specs/funcionalidades/notificacoes.md);
  [organizations](../specs/funcionalidades/organizacoes.md); [account](../specs/funcionalidades/conta.md).
- RFC 8030 (Generic Event Delivery Using HTTP Push) and RFC 8292 (VAPID).
- Android Browser Helper: notification delegation in Trusted Web Activities.
