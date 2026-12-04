# Feature: notifications on the device

- **Status:** Approved on 2026-12-04.
- **Basis:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push from AWS);
  [organizations](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [submissions API](api-envios.md); [account](conta.md); [error logging](registro-de-erros.md).

## Context

Owner and manager only learn that someone joined the organization or that a municipality submitted
the survey when they open the app, and nobody reminds the team that a cycle is about to start. Three
notifications solve this: **joining the organization**, **new submission** and **cycle reminder**.
The app keeps working without them: the notification is a shortcut, not the only path to the
information.

Invites are by link (F-ORG-003) and the server does not know who received the link. That is why the
notification goes to whoever invited, when someone **joins**, and not to the invitee.

## F-NOT-001 — Turn on notifications on this device

1. Notifications are **per device** and **only when logged in**. In the account menu, the
   **Notifications on this device** action opens a modal with three options, all off at first:
   - **Organization joins** (only shown to people who are owner or manager of some organization);
   - **New team submissions** (same);
   - **Cycle reminders** (everyone).
2. Turning on the first option asks for the browser permission (on Android, the app's). The request
   only happens through this action, never when opening the app.
3. Permission denied: the modal explains that notifications are blocked and how to allow them in the
   browser or Android settings; the options stay off.
4. Browser without support (for example, Safari on iPhone without the site added to the home
   screen): the modal says this device does not receive notifications and why, with no options.
5. The choices apply to all of the person's organizations. Turning off all three deletes this
   device's subscription on the server. Signing out also deletes this device's subscription.

**Acceptance criteria**

1. Opening the app does not show a permission request.
2. An agent (with no owner or manager role in any organization) sees only "Cycle reminders".
3. After signing out, the device no longer receives notifications.

## F-NOT-002 — Joining the organization

1. When someone accepts an invite and **becomes a member** (F-ORG-003), the organization's owners
   and managers who turned on "Organization joins" receive:
   **"{nome} joined {organização} as {papel}"**. Someone who was already a member and opened the
   link again does not trigger a notification.
2. Tapping the notification opens the organization (`/organizacoes/<id>`).

## F-NOT-003 — New submission

1. When a submission is **stored** (after the processor, not when the API accepts it), the
   organization's owners and managers who turned on "New team submissions" receive:
   **"{município} – {região}: {LIRAa|LIA} of {mês/ano do início} received. IIP {iip}%."**
   The index is the submission's (`iip_aegypti`), formatted in the device's language; the server
   does not calculate risk (classification belongs to the calculator, ADR-0004).
2. Whoever made the submission does not get a notification for their own submission.
3. Submission notifications from the same organization **replace each other** in the tray (same
   tag): 30 submissions in a day leave a single notification, the one for the last submission.
4. Tapping the notification opens the organization's submissions dashboard
   (`/levantamentos/admin`, with it active).

## F-NOT-004 — Cycle calendar and reminder

1. On the organization page, owner and manager mark the **cycle months** (January to December, as
   many as they want; none marked at first). Agents see the months, without editing.
2. **7 days before the 1st** of each marked month, members who turned on "Cycle reminders"
   receive: **"The {mês} cycle of {organização} starts in 7 days."** Tapping opens the surveys list
   (`/levantamentos`).
3. The reminder goes out once a day, at 12:00 UTC (morning in the Americas, afternoon in Africa and
   Portugal, evening in Timor-Leste). With no months marked, there is no reminder.

**Acceptance criterion:** with March marked, the reminder arrives on February 22 (23 in a leap
year: the server counts 7 days by the date) to whoever turned it on, and does not arrive to whoever
did not.

## F-NOT-005 — Language, text and privacy

1. The notification text comes out in the app's language on the device (pt, es or en), stored in
   the subscription and updated when the person switches language.
2. The notification content travels end-to-end encrypted (Web Push); the browser's push service
   does not read it. The join notification carries the name of who joined, which owners and
   managers already see in the members list (F-ORG-004).
3. The server log (F-LOG) keeps only how many notifications went out and how many failed, per
   event; never the endpoint, the keys or the text.
4. A subscription that the push service reports as expired (404 or 410) is deleted.
5. Deleting the account (F-CONTA-001) deletes the person's subscriptions; leaving an organization
   stops its notifications (recipients come from the members list at sending time).

## F-NOT-006 — Android (TWA)

1. The Play package starts using Android Browser Helper's **notification delegation**: the
   notification shows up with the LIRAa name and icon, and the permission request (Android 13+)
   comes from the app.
2. This requires a new package (higher `versionCode`) uploaded to Play. Until the update, the old
   TWA shows notifications as coming from Chrome, if Chrome has permission.

## Model (server)

- Subscription: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, lembretes, criadaEm}`).
- Cycle months: field `ciclos` (list from 1 to 12) in the organization's `META` and, for
  scheduling, one item per month: PK `CICLO#<mês>`, SK `ORG#<org>`.
- New routes (authenticated): `PUT /avisos` (creates or updates this device's subscription),
  `DELETE /avisos` (deletes it), `PUT /organizacoes/<id>/ciclos` (owner or manager).
- The processor (new submission), invite acceptance (join) and a daily scheduled Lambda (reminder)
  build the recipient list from the organization's members and send the notifications.

## Out of scope

- Notifications by email or SMS.
- Notifying the invitee (the invite is still by link).
- Reminder about a stalled survey on the device (data that only exists offline).
- Choosing notifications per organization (the choices apply to all).
