# Funcionalidad: plan de muestreo y sorteo (Fase 2)

- **Estado:** Implementada (calculadora 0.0.4 publicada en npm; `liraa-app` el 2026-11-28)
- **Base:** [decisiones de experiencia](../../ux/decisoes-de-experiencia.md);
  [jornada](jornada.md) etapas 2 y 3; [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md).
- **Reglas de dominio:** RN-AMO-001 a RN-AMO-008, RN-SOR-001 a RN-SOR-005.

## F-PLA-001 — Pantalla del plan de muestreo (etapa 2)

- Pantalla propia (`levantamentos/plano/:id`), sin modal. Lista de estratos y estrato elegido
  como se definen en [volumen](volume.md) F-VOL-002 a F-VOL-005: lado a lado en el PC, con
  desplazamientos separados; selector con lista en pantalla completa por debajo de 900 px.
- Cada estrato pide solo **inmuebles** y **manzanas** (RN-AMO-003: el número de manzanas se
  digita, no es la suma de los barrios).
- Al digitar, aparecen calculados: inmuebles programados, inmuebles por manzana, fracción
  inspeccionada en la manzana (50% o 20%), manzanas de la muestra, % de manzanas e intervalo
  (RN-AMO-001 a 006).
- Alerta no bloqueante de composición (RN-AMO-008).
- Totales del municipio en la línea del título ([volumen](volume.md) F-VOL-003): estratos, inmuebles
  en los estratos, inmuebles programados y manzanas de la muestra.
- Agregar y quitar estrato; quitar pide confirmación si el estrato ya tiene barrios o sorteo.

## F-SOR-001 — Pantalla de barrios y sorteo (etapa 3)

- Misma lista y detalle de la etapa 2 ([volumen](volume.md) F-VOL-003), con búsqueda también por el
  nombre del barrio y totales de estratos y manzanas sorteadas. Para el estrato elegido, el resumen del plan (F-PLA-001) y la tabla de barrios
  **editable en línea**: nombre y manzanas, en el orden del sorteo.
- Reordenar barrios (subir y bajar), porque el orden cambia el sorteo continuo (RN-SOR-003).
- **Pegar lista de barrios**: una línea por barrio, `nome;quarteirões` o `nome<TAB>quarteirões`
  (hoja de cálculo).
- Verificación en vivo (RN-SOR-005): suma de los barrios contra el total del estrato; después del
  sorteo, sorteadas contra la muestra.

## F-SOR-002 — Sorteo explícito y bloqueado

- El sorteo solo ocurre cuando el usuario hace clic en **"Sortear manzanas"** (corrige la crítica U8:
  abrir la pantalla no sortea ni guarda nada).
- Después del sorteo el resultado queda **bloqueado** y muestra la fecha y hora y la manzana inicial.
- **"Rehacer sorteo"** pide confirmación: rehacer cambia todas las manzanas del estrato.
- Si el usuario cambia inmuebles, manzanas o barrios de un estrato ya sorteado, el sorteo queda
  marcado como **desactualizado** y la etapa 3 vuelve a "En curso" hasta rehacerlo.

## F-SOR-003 — Resultado del sorteo

- Manzanas sorteadas en **números grandes** por barrio; un barrio sin sorteo muestra
  **"No inspeccionar"** (RN-SOR-004).
- **Compartir** la lista en texto (por barrio), usando la función de compartir del sistema cuando
  exista y, si no existe, copiando al portapapeles.
- **Descargar lista** y **Descargar hoja de campo**, para el estrato actual o todos los sorteados
  ([impresos del sorteo](impressos-do-sorteio.md) F-IMP-001 a F-IMP-004).

## Fuera del alcance de la Fase 2

Arrastrar y soltar para reordenar (queda subir/bajar), mapa de manzanas (ADR-0013), consolidado.
