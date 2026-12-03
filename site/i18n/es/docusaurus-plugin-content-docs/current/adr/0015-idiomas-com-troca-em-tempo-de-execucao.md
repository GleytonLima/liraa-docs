# ADR-0015: Ofrecer portugués, español e inglés con cambio en tiempo de ejecución

- **Estado:** Aceptada
- **Fecha:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

LIRAa App solo habla portugués. El propietario del proyecto quiere la app en **portugués, español e inglés**:
las pantallas, los mensajes de crítica de la calculadora y los PDF. Restricciones:

- la app es offline-first ([ADR-0003](0003-app-ionic-angular-offline-first.md)) y se distribuye como
  PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)): los tres idiomas deben funcionar sin
  internet, incluso en el primer cambio;
- buena parte del texto se arma en **funciones puras**, fuera de Angular (`jornada.ts`, `estratos.ts`,
  `impressos-sorteio.ts`), y se prueba sin inyección de dependencias;
- las reglas y los mensajes de crítica están en la biblioteca de cálculo
  ([ADR-0004](0004-regras-de-calculo-em-biblioteca-separada.md)), que hoy devuelve texto en
  portugués;
- los archivos `.lira` y `.lia` siguen el formato del programa oficial brasileño
  ([archivos para la vigilancia](../specs/funcionalidades/arquivos-svs.md)) y no pueden cambiar.

## Decisión

En `liraa-app`, usaremos un **módulo de idioma propio y síncrono** (`src/app/i18n/`): los tres
diccionarios van dentro del bundle, una función `t(chave, parâmetros)` sirve tanto a las funciones puras
como a los templates (pipe `t`), y el cambio es **en tiempo de ejecución**, mediante un selector en el menú. En
la primera apertura vale el idioma del navegador (español o inglés; si no, portugués); la elección del
selector queda guardada en el dispositivo.

En `liraa-calculadora-typescript`, las funciones que devuelven texto (críticas, alertas de estrato y
PDF) reciben un parámetro opcional `idioma` (`"pt" | "es" | "en"`, por defecto `"pt"`), con las
traducciones dentro de la propia biblioteca. Quien ya usa la biblioteca no cambia nada. Las alertas que la app
necesita distinguir reciben un **código** estable, para que ninguna decisión dependa del texto.

Los nombres técnicos siguen la terminología usual de la OPS/OMS, en un glosario único
([idiomas](../specs/funcionalidades/idiomas.md)). El contenido de los archivos `.lira`/`.lia` no se
traduce.

## Alternativas consideradas

- **i18n nativo de Angular (`@angular/localize`)**: genera un build por idioma (`/pt`, `/es`, `/en`).
  Cambiar de idioma recarga la app en otra dirección, el service worker y el deploy en Firebase
  quedan triplicados, y no alcanza el texto de las funciones puras.
- **Transloco o ngx-translate**: traducen en tiempo de ejecución, pero cargan los idiomas de forma
  asíncrona (por HTTP, desde `assets/`, que el service worker solo guarda después del primer uso) y
  dependen del servicio inyectado, lo que no sirve a las funciones puras ni a sus pruebas. Lo que la app
  necesita (clave, parámetros, plural simple) cabe en pocas líneas.
- **Traducir los mensajes de la calculadora en la app** (mapeando el texto en portugués): se rompe sin
  aviso cuando la biblioteca cambia una frase. La traducción queda junto a quien escribe el mensaje.

## Consecuencias

- Positivas: cambio inmediato y offline desde la primera vez; un solo build y un solo service worker;
  las funciones puras y las pruebas siguen simples (sin idioma, todo sale en portugués); la biblioteca
  sigue compatible con quien no pasa `idioma`.
- Negativas / costos: todo texto nuevo nace en tres idiomas (una prueba falla si falta una clave o
  un parámetro); los diccionarios pesan algunos KB en el bundle; la calculadora recibe una versión nueva en
  npm; las traducciones técnicas necesitan revisión de quien conoce la vigilancia en cada país.
- Lo que pasa a ser necesario: textos en `liraa-app/src/app/i18n/textos/<área>.ts`; números y
  fechas formateados según el idioma activo; el glosario revisado antes de divulgar la app fuera de Brasil.

## Referencias

- Spec: [idiomas](../specs/funcionalidades/idiomas.md).
