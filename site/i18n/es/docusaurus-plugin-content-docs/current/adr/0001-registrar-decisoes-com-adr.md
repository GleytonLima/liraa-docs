# ADR-0001: Registrar decisiones de arquitectura con ADR

- **Estado:** Aceptada
- **Fecha:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nueva

## Contexto

LIRAa nació como TCC del posgrado en Desarrollo Web Full Stack (PUC Minas, 2024).
Las decisiones de arquitectura están dispersas entre el texto del TCC, el código de siete repositorios
y la memoria del autor. Al retomar el proyecto en 2026, varios "porqués" ya no son obvios — por
ejemplo, por qué existe una primera versión en Spring Boot + PostgreSQL + Keycloak (2022) que
fue abandonada en favor de una arquitectura serverless (2024).

El proyecto pasará a desarrollarse con apoyo de agentes de IA, que necesitan contexto
explícito y versionado para no reabrir decisiones ya tomadas.

## Decisión

Toda decisión que afecte estructura, tecnología, integración externa o regla de negocio relevante
se registrará como ADR en `liraa-docs/adr/`, numerada secuencialmente, en el formato de
[0000-template.md](0000-template.md). Las decisiones anteriores a esta ADR se registrarán como
**retroactivas**, con el contexto reconstruido a partir del TCC y del código, marcando lo que sea
inferido.

Las ADR no se editan después de aceptadas, excepto para cambiar el estado. Un cambio de rumbo genera
una nueva ADR que **sustituye** a la anterior.

## Alternativas consideradas

- **Mantener las decisiones solo en el TCC** — el documento es estático, no evoluciona con el código y no lo
  leen los agentes ni quien llega al repositorio.
- **Wiki de GitHub** — queda fuera del versionado junto con las specs y no aparece en los PR.

## Consecuencias

- Cada PR que cambia la arquitectura debe incluir o referenciar una ADR.
- El índice en [README.md](README.md) debe mantenerse.
- Costo bajo: un archivo markdown por decisión.

## Actualización (2026-12-02)

Además del estado, una ADR aceptada puede recibir al final una nota corta "Actualización (AAAA-MM-DD)"
cuando parte de ella queda desactualizada sin justificar una nueva ADR. El texto original no cambia.

## Referencias

- Michael Nygard, *Documenting Architecture Decisions* (2011).
- [ADR-0002](0002-liraa-docs-como-hub-de-specs-e-adrs.md)
