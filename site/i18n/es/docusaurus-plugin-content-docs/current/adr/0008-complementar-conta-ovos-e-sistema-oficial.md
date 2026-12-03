# ADR-0008: Posicionar LIRAa App como complemento de Conta Ovos y del Sistema LIRAa/LIA

- **Estado:** Propuesta
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

Investigación hecha en noviembre de 2026:

- El Ministerio de Salud de Brasil **no** lanzó una versión web ni app del Sistema LIRAa/LIA. La versión
  distribuida por las secretarías estaduales es el programa de escritorio de 2017/2020, que genera los archivos
  `.lira` y `.lia` enviados a las regionales.
- Las *Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas* (MS, abril de 2025)
  priorizan el monitoreo con **ovitrampas** y mantienen el LIRAa/LIA obligatorio **al menos una
  vez al año**, en el período preepidémico. Municipios y estados hacen de 1 a 4 ciclos.
- Las ovitrampas ya tienen herramienta oficial, **Conta Ovos** (Fiocruz, CEFET-RJ, FGV, con
  supervisión del MS). Cubre ovitrampas, visitas a manzanas con depósitos A1 a E, EDL,
  mapas y tiene API REST, pero **no** hace plan de muestreo, sorteo, estratos ni IIP/IB/ITR.

## Decisión (propuesta)

LIRAa App se concentra en lo que ninguna herramienta oficial moderna hace — el levantamiento por
muestreo del LIRAa y del LIA — y se integra a las herramientas existentes en lugar de competir:

1. reproducir fielmente las reglas del Sistema LIRAa/LIA (ver [ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md));
2. exportar los archivos `.lira` y `.lia` en el formato oficial, para que el municipio siga
   entregando lo que la regional espera;
3. evaluar el envío de las visitas de manzana del LIRAa a Conta Ovos vía API.

## Alternativas consideradas

- **Construir también el monitoreo con ovitrampas** — duplicaría una herramienta oficial ya
  adoptada por más de 1,6 mil municipios.
- **Sustituir el envío oficial** por el backend propio — exigiría la adhesión del Ministerio y de las
  secretarías estaduales.

## Consecuencias

- El formato `.lira`/`.lia` se vuelve un requisito de primera clase.
- El backend propio pasa a ser opcional (dashboards e historial), no el canal oficial.
- Riesgo: Fiocruz puede incluir un módulo de LIRAa en Conta Ovos; reevaluar periódicamente.

## Actualización (2026-12-02)

Los ítems 1 y 2 están implementados: reglas del sistema oficial en `liraa-calculadora-typescript`
([ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md)) y archivos `.lira`/`.lia` en la etapa de
Entrega. El ítem 3 (envío a Conta Ovos) sigue en evaluación, por eso el estado sigue siendo Propuesta.

## Referencias

- Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas — Vigilância entomológica
  e controle vetorial (MS, 2025).
- Nota Técnica nº 3/2025-CGARB/DEDT/SVSA/MS (ovitrampas).
- Manual de Conta Ovos — https://contaovos.com
