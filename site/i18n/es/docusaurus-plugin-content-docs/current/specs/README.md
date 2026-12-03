# Especificaciones (Spec-Driven Development)

Este directorio es la fuente de verdad del **comportamiento** de LIRAa App. El código de los otros
repositorios implementa lo que está aquí; cuando los dos difieren, la spec vale hasta que se cambie
por PR (ver [ADR-0002](../adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

## Organización

| Carpeta | Contenido |
|---|---|
| [`dominio/`](dominio/regras-negocio.md) | Reglas de negocio de LIRAa/LIA, independientes de pantalla o tecnología |
| `funcionalidades/` | Especificaciones de funcionalidades de la app (flujo, pantallas, criterios de aceptación) |

El porqué de las decisiones de arquitectura está en [`../adr/`](../adr/README.md). La evidencia de
las reglas extraídas del programa oficial está en
[`../sistema-oficial/`](../sistema-oficial/sistema-liraa-lia-desktop.md).

## Reglas de negocio

Cada regla tiene un ID estable con el formato `RN-<ÁREA>-NNN`:

| Área | Tema |
|---|---|
| `TIPO` | Elección entre LIRAa y LIA |
| `AMO` | Plan de muestreo (tamaño de la muestra, manzanas) |
| `SOR` | Sorteo de manzanas |
| `CON` | Consolidado y crítica de los datos de campo |
| `IND` | Índices (IIP, IB, ITR, pérdida) y clasificación de riesgo |
| `ARQ` | Archivos `.lira` / `.lia` |
| `NEC` | Planificación de necesidades |
| `GER` | Reglas generales (redondeo, índice sin inspeccionados) |

Cada regla incluye:

- **Regla** — lo que debe ocurrir, en lenguaje del dominio;
- **Fórmula / pseudocódigo**, cuando hay cálculo;
- **Ejemplos** — entradas y salidas esperadas, que se convierten en pruebas;
- **Fuente** — manual, nota técnica o programa oficial (con enlace a la evidencia);
- **Certeza** — *confirmado* (leído en el código o en la norma) o *probable* (inferido);
- **Implementación** — la situación en el código (dónde está y si difiere) está en [situación de la calculadora](dominio/situacao-calculadora.md).

Los IDs nunca se reutilizan. Una regla que deja de valer se marca como **revocada**, con el
motivo.

## Trazabilidad

- Las pruebas de `liraa-calculadora-typescript` citan el ID en el nombre de la prueba
  (ej.: `it("RN-TIPO-001: ...")`).
- Las PR que cambian comportamiento citan los IDs afectados.
- Las specs de funcionalidad hacen referencia a las reglas por sus IDs, sin repetir el contenido.

## Flujo para cambiar una regla

1. Abrir una PR en `liraa-docs` que cambie la spec (y el ADR, si el cambio es de rumbo).
2. Actualizar las pruebas en la calculadora citando el ID.
3. Implementar en el código hasta que las pruebas pasen.
