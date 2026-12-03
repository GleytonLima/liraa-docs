# Diagrams

The `.puml` files in this folder are the source. On the site they are drawn from the current file by
the public PlantUML server. All of them were reviewed on 2026-12-02. The 2023 C4 models, made in
Visual Paradigm (`.vpd` and PNG), gave way to `c4-containers.puml` and remain in the git history.

## C4: containers

![C4: containers](c4-containers.puml)

## Backend on AWS

![Backend on AWS](backend.puml)

## Use cases

![Use cases](casos-uso.puml)

## Calculator classes

The calculation rules live in the `liraa-calculadora-typescript` library
([ADR-0004](../adr/0004-regras-de-calculo-em-biblioteca-separada.md)). The app only calls it.

![Calculator classes](classes-calculadora.puml)
