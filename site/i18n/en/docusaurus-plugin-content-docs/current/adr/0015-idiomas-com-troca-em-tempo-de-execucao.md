# ADR-0015: Offer Portuguese, Spanish and English with runtime switching

- **Status:** Accepted
- **Date:** 2026-12-01
- **Deciders:** Gleyton Lima
- **Type:** New

## Context

The LIRAa App only speaks Portuguese. The project owner wants the app in **Portuguese, Spanish and
English**: the screens, the calculator's check messages and the PDFs. Constraints:

- the app is offline-first ([ADR-0003](0003-app-ionic-angular-offline-first.md)) and distributed as
  a PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)): the three languages need to work without
  internet, including on the first switch;
- a good part of the text is built in **pure functions**, outside Angular (`jornada.ts`, `estratos.ts`,
  `impressos-sorteio.ts`), and tested without dependency injection;
- the rules and the check messages live in the calculation library
  ([ADR-0004](0004-regras-de-calculo-em-biblioteca-separada.md)), which today returns text in
  Portuguese;
- the `.lira` and `.lia` files follow the format of the official Brazilian program
  ([files for surveillance](../specs/funcionalidades/arquivos-svs.md)) and cannot change.

## Decision

In `liraa-app`, we will use our **own synchronous language module** (`src/app/i18n/`): the three
dictionaries go inside the bundle, a function `t(chave, parâmetros)` serves both the pure functions
and the templates (pipe `t`), and switching happens **at runtime**, through a selector in the menu.
On the first opening the browser language applies (Spanish or English, otherwise Portuguese); the
selector's choice is saved on the device.

In `liraa-calculadora-typescript`, the functions that return text (checks, stratum warnings and
PDFs) receive an optional `idioma` parameter (`"pt" | "es" | "en"`, default `"pt"`), with the
translations inside the library itself. Whoever already uses the library changes nothing. Warnings
the app needs to tell apart get a stable **code**, so that no decision depends on the text.

Technical names follow the usual PAHO/WHO terminology, in a single glossary
([languages](../specs/funcionalidades/idiomas.md)). The content of the `.lira`/`.lia` files is not
translated.

## Alternatives considered

- **Angular's native i18n (`@angular/localize`)**: generates one build per language (`/pt`, `/es`, `/en`).
  Switching language reloads the app at another address, the service worker and the Firebase deploy
  are tripled, and it does not reach the text of the pure functions.
- **Transloco or ngx-translate**: they translate at runtime, but load the languages
  asynchronously (over HTTP, from `assets/`, which the service worker only stores after the first
  use) and depend on the injected service, which does not suit the pure functions or their tests.
  What the app needs (key, parameters, simple plural) fits in a few lines.
- **Translate the calculator's messages in the app** (mapping the Portuguese text): breaks without
  warning when the library changes a sentence. The translation stays with whoever writes the
  message.

## Consequences

- Positive: immediate, offline switching from the first time; a single build and a single service
  worker; pure functions and tests remain simple (without a language, everything comes out in
  Portuguese); the library stays compatible with whoever does not pass `idioma`.
- Negative / costs: every new text is born in three languages (a test fails if a key or a parameter
  is missing); the dictionaries weigh a few KB in the bundle; the calculator gets a new version on
  npm; the technical translations need review by someone who knows surveillance in each country.
- What now needs to be done: texts in `liraa-app/src/app/i18n/textos/<área>.ts`; numbers and
  dates formatted by the active language; the glossary reviewed before promoting the app outside
  Brazil.

## References

- Spec: [languages](../specs/funcionalidades/idiomas.md).
