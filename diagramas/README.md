# Diagramas

Os `.puml` desta pasta são a fonte. No site eles são desenhados a partir do arquivo atual, pelo
servidor público do PlantUML. Todos foram revistos em 2026-12-02. Os modelos C4 de 2023, feitos no
Visual Paradigm (`.vpd` e PNG), deram lugar ao `c4-containers.puml` e continuam no histórico do git.

## C4: contêineres

![C4: contêineres](c4-containers.puml)

## Backend na AWS

![Backend na AWS](backend.puml)

## Casos de uso

![Casos de uso](casos-uso.puml)

## Classes da calculadora

As regras de cálculo ficam na biblioteca `liraa-calculadora-typescript`
([ADR-0004](../adr/0004-regras-de-calculo-em-biblioteca-separada.md)). O app só a chama.

![Classes da calculadora](classes-calculadora.puml)
