# ADR-0017: Publish Android as a TWA of the PWA, instead of the Capacitor app

- **Status:** Accepted
- **Date:** 2026-12-01
- **Deciders:** Gleyton Lima
- **Type:** New
- **Partly supersedes:** [ADR-0003](0003-app-ionic-angular-offline-first.md) (Android packaging
  with Capacitor; the offline-first Ionic/Angular app remains)

## Context

The Android app (`com.maolabs.liraa`, "LIRAa Fácil") is a Capacitor package: the web build goes
**inside** the APK. Every change to the app needs a new signed AAB and a new Play release; the store
version (1.2, `versionCode 3`, April 2025) is far behind the site — no LIA, Review, Delivery,
languages or country profile. The PC browser is already the main target and the app is distributed
as a PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)), with a service worker and a new-version
notice.

## Decision

Android becomes a **Trusted Web Activity (TWA)** that opens `https://liraa.maolabs.com.br`
full screen in the device's Chrome, with Google's `android-browser-helper` library. The project
lives in `liraa-app/twa/`, with the **same package** (`com.maolabs.liraa`) and the **same upload
key**, to arrive as an update of the existing app. The TWA uses the custom domain
`liraa.maolabs.com.br` (CNAME to Firebase Hosting), and not `liraa-app.web.app`: changing the
address later would require a new store version and would make the user lose again what they saved
on the device. The site proves the app is its own through the
`/.well-known/assetlinks.json` file (Digital Asset Links). After this release, app changes
reach Android through the site deploy, with no new store version.

## Alternatives considered

- **Keep Capacitor and publish on every change**: what we have today; the store version is
  always behind.
- **Capacitor with `server.url` pointing to the site**: updates by itself, but WebView is not the
  path Google recommends for a PWA (risk of "minimum functionality" in the review), the
  first opening needs internet and the native Cognito login would have to be redone.
- **Capacitor "over the air" updates (Capgo, Appflow)**: a paid service or one to maintain, to
  solve what the PWA already solves.

## Consequences

- Positive: a single app (the site); Android receives every deploy; the service worker gives the
  same offline as the browser; the login is the same as the site's.
- Negative / costs:
  - **Surveys saved in the Capacitor app do not migrate**: they stay in the old app's WebView
    storage, and the TWA uses Chrome's storage for `liraa.maolabs.com.br`. Whoever updates loses
    what they have not sent or downloaded. Mitigation: warn in the release notes ("send or download
    your surveys before updating").
  - Requires Chrome (or a TWA-compatible browser) on the device; without it, it opens in a regular
    tab.
  - Without a valid `assetlinks.json`, the app opens with the address bar. The file needs the
    SHA-256 fingerprint of the **Google Play signing key** (Play Console → App integrity), in
    addition to the upload key.
  - Changing the icon, name or permissions still requires publishing to the store.
  - Browser storage is separated by address: whoever uses the site at `liraa-app.web.app`
    does not see those surveys at `liraa.maolabs.com.br`. Both addresses remain online; the
    `web.app` one is not redirected while there is local data in it.
- What now needs to be done: `assetlinks.json` published on Firebase (served on both
  addresses) (`firebase.json` stops
  ignoring `.well-known`); the address `https://liraa.maolabs.com.br` in the Cognito return
  URLs; the Capacitor `android/` project can be removed after the first
  TWA version is published.

## Update (2026-12-02)

The Capacitor `android/` project, `capacitor.config.ts` and the `@capacitor/*` dependencies were
removed from `liraa-app`, along with the code that only served the native app (storing the login
in Preferences and the login callback through `com.maolabs.liraa://`). Android is now only the TWA
in `twa/`.

## References

- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity
- android-browser-helper: https://github.com/GoogleChrome/android-browser-helper
- Digital Asset Links: https://developers.google.com/digital-asset-links
