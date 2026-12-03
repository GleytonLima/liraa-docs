# ADR-0009: Usar el Sistema LIRAa/LIA oficial como referencia de las reglas

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

El Manual de LIRAa (MS, 2013) describe la metodología del LIRAa, pero no trae varias reglas que el
programa oficial aplica: el LIA no aparece en el manual; los rangos de 100%, 33% y 20% y los cortes por
número de inmuebles solo existen en el programa y en materiales estaduales. El TCC (2024) reconstruyó
algunas reglas observando la pantalla del programa, sin acceso al código.

En 2026 el paquete oficial "LIRAa-LIA Municípios" (versión distribuida por la SES-MG, archivos de
diciembre de 2020) se analizó de forma estática: el ejecutable es Delphi, los formularios y los eventos
se extrajeron y las rutinas de cálculo se desensamblaron, sin ejecutar el programa.

## Decisión

Cuando el manual sea omiso o ambiguo, el **comportamiento del Sistema LIRAa/LIA oficial** es la
referencia de las reglas de LIRAa App. Cada regla extraída se registra en
[specs/dominio](../specs/dominio/regras-negocio.md) con ID `RN-*`, con la evidencia en
[estudio del sistema oficial](../sistema-oficial/sistema-liraa-lia-desktop.md) (rutina y dirección en el ejecutable) y el grado de
certeza (*confirmado* o *probable*).

Las divergencias intencionales respecto al programa oficial (por ejemplo, corregir un error suyo)
exigen una ADR propia.

## Alternativas consideradas

- **Seguir solo el manual de 2013** — deja el LIA y los redondeos sin definición.
- **Interpretar libremente** — el resultado no coincidiría con lo que reciben las regionales.

## Consecuencias

- Las pruebas de la calculadora deben reproducir los números del programa oficial para los mismos datos.
- El análisis vale para la versión analizada; las versiones futuras del programa oficial deben
  compararse de nuevo.
- El ejecutable y la base de datos oficiales no se versionan en este repositorio; solo la documentación de las
  reglas.

## Referencias

- [sistema-oficial/sistema-liraa-lia-desktop.md](../sistema-oficial/sistema-liraa-lia-desktop.md)
- Manual de LIRAa, MS, 2013.
- CEVS/RS, *Dúvidas frequentes LIRAa/LIA* e *Instruções para uso do Sistema LIRAa/LIA*.
