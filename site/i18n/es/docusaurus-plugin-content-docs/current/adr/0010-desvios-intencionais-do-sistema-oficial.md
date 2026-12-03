# ADR-0010: Desvíos intencionales respecto al Sistema LIRAa/LIA oficial

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

La [ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md) adopta el programa oficial como
referencia de las reglas y exige una ADR para cualquier desvío intencional. El estudio del sistema oficial
([evidencias](../sistema-oficial/sistema-liraa-lia-desktop.md)) encontró comportamientos que
parecen errores del programa oficial o que contradicen el Manual de LIRAa.

## Decisión

LIRAa App **se desvía** del programa oficial en los puntos de abajo. Todos están marcados en las reglas de
[regras-negocio.md](../specs/dominio/regras-negocio.md).

| Regla | Programa oficial | LIRAa App | Motivo |
|---|---|---|---|
| RN-SOR-001 | Manzana inicial `Random(k) + Random(2)` (no uniforme) | Entero uniforme en `[1, round(IA)]` | Sorteo sin sesgo |
| RN-SOR-003 | Barrio "No inspeccionar" no descuenta el inicio; el barrio siguiente reutiliza el mismo inicio | Descuenta las manzanas del barrio y continúa la secuencia | Mantiene continuo el muestreo sistemático del estrato |
| RN-SOR-005 | Solo alerta cuando el total sorteado supera `Qa` | Alerta por encima y por debajo | Evita una muestra menor que la planificada |
| RN-CON-002 | La crítica del LIRAa suma aegypti y albopictus | Mantiene la crítica combinada y agrega alerta por especie, como en el LIA | Detecta errores que la suma oculta |
| RN-IND-004 | Pérdida del LIA sin protección (negativa o división por cero) | Misma regla del LIRAa | Consistencia |
| RN-IND-007 | % de estratos por rango con 2 decimales (`'%1f'`) | 1 decimal | Probable error de tipeo |
| RN-IND-008 | Desviación estándar a partir de la varianza ya redondeada | Varianza sin redondear | Precisión |
| RN-NEC-002 | Una rama divide por "días" dos veces | Divide una vez | Probable error |

El **archivo `.lira`/`.lia` sigue idéntico** al oficial. Los desvíos afectan el sorteo, las
alertas y las pantallas, nunca el formato entregado a las regionales.

## Alternativas consideradas

- **Reproducir todo, incluso los errores** — máxima compatibilidad, pero mantiene muestras
  sesgadas y alertas fallidas.
- **Corregir sin registrar** — el próximo lector pensaría que LIRAa App está equivocado respecto al
  oficial.

## Consecuencias

- Las pruebas de compatibilidad comparan con el programa oficial en todo, menos en los ítems de arriba, que
  tienen pruebas propias.
- Un municipio que rehaga el sorteo en el programa oficial puede obtener manzanas diferentes.
- Si el Ministerio corrige el programa, revisar esta ADR.

## Referencias

- [regras-negocio.md](../specs/dominio/regras-negocio.md)
- [sistema-oficial/sistema-liraa-lia-desktop.md](../sistema-oficial/sistema-liraa-lia-desktop.md)
