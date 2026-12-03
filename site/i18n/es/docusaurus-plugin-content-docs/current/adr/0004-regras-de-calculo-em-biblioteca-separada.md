# ADR-0004: Aislar las reglas de cálculo en una biblioteca TypeScript

- **Estado:** Aceptada
- **Fecha:** 2023 (registrada el 2026-11-28)
- **Decisores:** Gleyton Lima
- **Tipo:** Retroactiva

## Contexto

Los cálculos de LIRAa (tamaño de la muestra, sorteo de manzanas, IIP, IB, ITR, clasificación de
riesgo) son la parte más crítica del sistema y no están totalmente descritos en el Manual de LIRAa
(2013). Necesitan probarse de forma aislada y pueden usarse tanto en la app como en el backend.

## Decisión

Las reglas de cálculo viven en el paquete `liraa-calculadora-typescript`, publicado en npm y consumido
por `liraa-app` como dependencia versionada. La documentación de la API se genera con TypeDoc y
se publica en GitHub Pages.

## Alternativas consideradas

*(inferido)*

- **Cálculo dentro de la app** — impediría la reutilización en el backend y mezclaría regla con interfaz.
- **Cálculo solo en el backend** — rompería el uso offline (ver [ADR-0003](0003-app-ionic-angular-offline-first.md)).

## Consecuencias

- Las reglas pueden probarse con pruebas unitarias sin interfaz.
- Todo cambio de regla exige publicar una nueva versión de la biblioteca y actualizar la app.
- El backend (`liraa-backend-serverless`) hoy **no** usa la biblioteca: valida el payload con
  JSON Schema y confía en los índices ya calculados en el cliente.
- La biblioteca pasa a ser la implementación de referencia de las reglas `RN-*` (ver
  [specs](../specs/README.md)).

## Referencias

- https://github.com/GleytonLima/liraa-calculadora-typescript
- TCC, sección 2.1.5.
