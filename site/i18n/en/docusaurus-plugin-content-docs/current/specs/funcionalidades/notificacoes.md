# Feature: notifications on the device

- **Status:** Approved on 2026-12-04.
- **Basis:** [ADR-0020](../../adr/0020-notificacoes-com-web-push.md) (Web Push from AWS);
  [organizations](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [submissions API](api-envios.md); [account](conta.md); [error logging](registro-de-erros.md).

## Context

Owner and manager only learn that someone joined the organization or that a municipality submitted
the survey when they open the app, and they have no way to call the team (cycle start, meeting,
submission deadline) without leaving LIRAa. Three notifications solve this: **joining the
organization**, **new submission** and **organization notices**, written by an owner or manager and
sent right away or scheduled. The app keeps working without them: the notification is a shortcut,
not the only path to the information.

Invites are by link (F-ORG-003) and the server does not know who received the link. That is why the
notification goes to whoever invited, when someone **joins**, and not to the invitee.

## F-NOT-001 — Turn on notifications on this device

1. Notifications are **per device** and **only when logged in**. In the account menu, the
   **Notifications on this device** action opens a modal with three options, all off at first:
   - **Organization joins** (only shown to people who are owner or manager of some organization);
   - **New team submissions** (same);
   - **Organization notices** (everyone).
2. Turning on the first option asks for the browser permission (on Android, the app's). The request
   only happens through this action, never when opening the app.
3. Permission denied: the modal explains that notifications are blocked and how to allow them in the
   browser or Android settings; the options stay off.
   The server accepts subscriptions only from the browsers' push services (Chrome and Android,
   Firefox, Edge, Safari); any other address returns 400.
4. Browser without support (for example, Safari on iPhone without the site added to the home
   screen): the modal says this device does not receive notifications and why, with no options.
5. The choices apply to all of the person's organizations. Turning off all three deletes this
   device's subscription on the server. Signing out also deletes this device's subscription.
6. At most 10 devices with notifications per person (F-NOT-007).
7. **The subscription renews itself.** When the app opens with a logged-in user, if this device has
   notifications on and the permission is still granted, the app checks the subscription: if it is
   gone (app update, browser data cleared, push service expired it), it subscribes again without
   asking; and it sends the subscription to the server, which may have deleted it after a 404 or
   410 (F-NOT-005). Sending the same subscription again only updates the record (it does not count
   as a new device).
8. **Notifications that stopped.** If this device had notifications on and the permission is no
   longer granted, the modal starts with the alert "Notifications on this device stopped" and what
   to do: permission back to default → turn on again and save (the request appears); permission
   denied → the blocked notifications text (item 3 or F-NOT-006).

**Acceptance criteria**

1. Opening the app does not show a permission request.
2. An agent (with no owner or manager role in any organization) sees only "Organization notices".
3. After signing out, the device no longer receives notifications.
4. With notifications on and permission granted, deleting the subscription on the server (or in the
   browser) and opening the app again makes the device receive notifications again, without going
   through the modal.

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

## F-NOT-004 — Organization notices (right away or scheduled)

1. On the organization page, owner and manager see the **Organization notices** section, with the
   scheduled notices and the **New notice** action. Agents do not see the section.
2. **New notice** opens a modal with:
   - **Title** (required, up to 60 characters) and **Message** (required, up to 200);
   - **Who for**: checkboxes Owners, Managers and Agents, all checked at first (at least one);
   - **When**: **Send now** or **Schedule**, with date and time (every 15 minutes, in the time zone
     of the device of whoever schedules) and **Repeat**: does not repeat, every week or every month.
3. Members with the checked roles who turned on "Organization notices" on some device receive it,
   **including whoever wrote it**, if they turned it on. The notification shows the title and the
   message as written (they are not translated) and, when tapped, opens the surveys list
   (`/levantamentos`).
4. **Send now** sends right away and reports how many devices the notice reached ("Notice sent to 3
   devices"); the notice is not stored. At most 5 per organization in 24 hours (F-NOT-007).
5. **Scheduled** goes out at the set time, with a delay of up to 15 minutes. What repeats:
   - **every week**: on the same day of the week and time;
   - **every month**: on the same day of the month and time; in a month without that day (31 in
     April), on the last day.
   A repetition only stops when someone cancels it.
6. The list shows, for each scheduled notice: title, next send (date and time in the device's time
   zone), repetition and who it is for. Owner and manager **cancel** any notice of the organization
   (with confirmation first). A notice that does not repeat leaves the list after being sent.
7. At most **20 scheduled notices** per organization. A date in the past or more than a year away is
   refused.
8. The time is stored in UTC: in a country with daylight saving time, a repeating notice may go out
   an hour earlier or later when the clocks change.

**Acceptance criteria**

1. A notice scheduled for Thursday at 9:00, every week, arrives on Thursdays between 9:00 and 9:15
   to whoever turned on "Organization notices" and has one of the checked roles, and does not arrive
   to the others.
2. A monthly notice scheduled for the 31st goes out on April 30 and on May 31.
3. Deleting the organization deletes its scheduled notices.

## F-NOT-005 — Language, text and privacy

1. The text of automatic notifications (join and submission) comes out in the app's language on the
   device (pt, es or en), stored in the subscription and updated when the person switches language.
   Organization notices go out as written.
2. The notification content travels end-to-end encrypted (Web Push); the browser's push service
   does not read it. The join notification carries the name of who joined, which owners and
   managers already see in the members list (F-ORG-004).
3. The server log (F-LOG) keeps only how many notifications went out and how many failed, per
   event; never the endpoint, the keys or the text.
4. A subscription that the push service reports as expired (404 or 410) is deleted.
5. Deleting the account (F-CONTA-001) deletes the person's subscriptions; leaving an organization
   stops its notifications (recipients come from the members list at sending time).
6. Notifications go out with **high urgency** (Web Push, RFC 8030): with normal urgency, an idle
   Android device holds the notification until it wakes up.

## F-NOT-006 — Android (TWA)

1. The Play package starts using Android Browser Helper's **notification delegation**: the
   notification shows up with the LIRAa name and icon, and the permission request (Android 13+)
   comes from the app.
2. This requires a new package (higher `versionCode`) uploaded to Play. Until the update, the old
   TWA shows notifications as coming from Chrome, if Chrome has permission.
3. **Own text in the Android app.** When opened from the Play app (TWA), the modal replaces the
   blocked notifications explanation with Android steps: Settings → Apps → LIRAa → Notifications →
   allow; then **close the app completely** (Force stop) and open it again, because Chrome only
   rereads the app's permission when it reopens; finally, turn notifications on in the modal.
4. In the Android app, with notifications available, the modal reminds people to set LIRAa's battery
   to **Unrestricted**: with battery saving, Android may drop notifications while the screen is
   locked.
5. The app knows it was opened by the TWA from the `android-app://` referrer of the first page, and
   remembers it until the tab closes.

## F-NOT-007 — Abuse limits

Notifications cost almost nothing (AWS free tier; the browser's push service does not charge). The
limits protect **people** from too many notifications (a compromised manager account, a repeated
click) and keep the browser from flagging LIRAa as spam.

1. **Send now**: at most **5 per organization in 24 hours**, counted back from the sending time (a
   rolling window, not the calendar day, so it does not depend on the time zone). The sixth is
   refused and the modal says when the next one can go out: **"Limit of 5 notices in 24 hours. The
   next one can go out from {date and time}."** (in the device's time zone and language). Scheduled
   notices do not count: they already have the limit of 20 per organization (F-NOT-004) and repeat
   at most weekly. Automatic notifications (join, new submission) do not count either: they only
   happen when there is a real action.
2. **Devices per person**: at most **10 with notifications on**. Turning them on in an 11th device
   deletes the oldest subscription (that device stops receiving, without warning). Updating the
   choices of a device already subscribed does not count as new.
3. **API calls**: the whole API accepts up to **20 requests per second, with bursts of 50** (API
   Gateway limit, for all routes and people together). Above that the answer is 429 and the app
   shows the generic error ("try again"). Normal use stays far below.

**Acceptance criteria**

1. Five "Send now" in a row in the same organization go out; the sixth is refused with the time
   when the first one turns 24 hours old, and no device receives that sixth notice.
2. In the same organization, a scheduled notice still goes out after five "Send now".
3. Turning notifications on in an 11th device leaves the person with 10 subscriptions, without the
   oldest one.

## Model (server)

- Subscription: PK `USUARIO#<sub>`, SK `PUSH#<hash do endpoint>`
  (`{endpoint, chaves, idioma, entradas, envios, organizacao, criadaEm}`).
- Scheduled notice: PK `ORG#<org>`, SK `AVISO#<id>`
  (`{titulo, mensagem, papeis, repeticao, proximo, dia, criadoPor, criadoEm}`; `proximo` in UTC,
  `dia` is the original day of the month, for the monthly one) and, for scheduling, one item per
  time slot: PK `AGENDA#<horário UTC de 15 em 15 min>`, SK `ORG#<org>#AVISO#<id>`.
- "Send now" limit (F-NOT-007): PK `ORG#<org>`, SK `LIMITE#AGORA`
  (`{envios: [UTC times of the last 24 h], versao}`; the write is conditioned on the `versao` read,
  so two sends at the same time cannot go over the limit).
- New routes (authenticated): `PUT /avisos` (creates or updates this device's subscription),
  `DELETE /avisos` (deletes it); owner or manager: `GET` and `POST /organizacoes/<id>/avisos`
  (list; send now or schedule) and `DELETE /organizacoes/<id>/avisos/<aviso>` (cancel).
- The processor (new submission), invite acceptance (join), the notice route (send now) and a
  Lambda scheduled every 15 minutes (scheduled notices) build the recipient list from the
  organization's members and send the notifications.

## Out of scope

- Notifications by email or SMS.
- Notifying the invitee (the invite is still by link).
- Reminder about a stalled survey on the device (data that only exists offline).
- Choosing notifications per organization (the choices apply to all).
