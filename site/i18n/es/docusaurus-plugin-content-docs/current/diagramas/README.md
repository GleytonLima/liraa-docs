# Diagramas

Los `.puml` de esta carpeta son la fuente. En el sitio se dibujan a partir del archivo actual, mediante el
servidor público de PlantUML. Todos fueron revisados el 2026-12-02. Los modelos C4 de 2023, hechos en
Visual Paradigm (`.vpd` y PNG), dieron lugar a `c4-containers.puml` y siguen en el historial de git.

## C4: contenedores

![C4: contenedores](c4-containers.puml)

## Backend en AWS

![Backend en AWS](backend.puml)

## Casos de uso

![Casos de uso](casos-uso.puml)

## Clases de la calculadora

Las reglas de cálculo están en la biblioteca `liraa-calculadora-typescript`
([ADR-0004](../adr/0004-regras-de-calculo-em-biblioteca-separada.md)). La app solo la llama.

![Clases de la calculadora](classes-calculadora.puml)
