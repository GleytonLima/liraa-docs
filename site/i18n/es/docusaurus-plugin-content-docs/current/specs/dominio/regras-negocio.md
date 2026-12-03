# Reglas de negocio del LIRAa y del LIA

Fuente de verdad de las reglas de cálculo de LIRAa App. Convenciones de IDs y trazabilidad en
[specs/README.md](../README.md).

**Fuentes:**

- **MS-2013** — Manual del LIRAa, Ministerio de Salud de Brasil, 2013.
- **MS-2025** — Directrices Nacionales para la Prevención y el Control de las Arbovirosis Urbanas, 2025.
- **CEVS-RS** — *Preguntas frecuentes LIRAa/LIA* e *Instrucciones de uso del Sistema LIRAa/LIA*.
- **SIS** — Sistema LIRAa/LIA oficial, versión del 2020-12-02, según el estudio del programa
  ([evidencias](../../sistema-oficial/sistema-liraa-lia-desktop.md)). Cuando el manual no dice nada,
  **SIS** es la referencia ([ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md)).

**Certeza:** *confirmado* = leído en el código o en la norma; *probable* = inferido.

**Desvíos del programa oficial:** donde LIRAa App hace algo distinto del programa oficial, la regla
lo dice en una **Observación/Nota** y el desvío está listado en el
[ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md).

**Notación:** `round(x, d)` es el redondeo decimal a `d` decimales usado por `Format('%.{d}f')`
de Delphi (ver RN-GER-001). `N` = inmuebles, `Q` = manzanas.

---

## GER — Reglas generales

### RN-GER-001 — Redondeo

Los valores mostrados y grabados se redondean con `round(x, d)`, la mitad lejos del cero.
Los índices y porcentajes usan 1 decimal; los conteos de inmuebles y manzanas usan 0 decimales.

- **Fuente:** SIS (uso de `Format('%.0f')` y `Format('%.1f')`). **Certeza:** confirmado para los
  decimales; *probable* para el criterio de desempate (la mitad lejos del cero), por validar con casos
  `x,5`.

### RN-GER-002 — Índices redondeados antes de comparar

Toda comparación con un índice (rangos de riesgo, filtros) usa el índice **ya redondeado** a 1 decimal.

- **Fuente:** SIS (índices grabados como texto `%.1f` y releídos). **Certeza:** confirmado.

### RN-GER-003 — Denominador cero

Cuando el denominador de un índice es cero, el índice **por estrato** queda vacío (nulo) y el índice
**municipal** vale `0`. Nunca mostrar `Infinity` ni `NaN`.

- **Fuente:** SIS. **Certeza:** confirmado (LIRAa); en el LIA el programa oficial no protege todos los
  casos, y la regla vale también para el LIA.

---

## TIPO — LIRAa o LIA

### RN-TIPO-001 — Elección del tipo de levantamiento

El tipo se decide por el total de inmuebles del municipio informado en el registro:

| Total de inmuebles | Tipo |
|---|---|
| `N >= 2000` | LIRAa |
| `N < 2000` | LIA |

Mensajes: "Debe realizarse el LIRAa" o "Debe hacerse el LIA, con inspección del X% de los inmuebles".

- **Fuente:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certeza:** confirmado.
- **Ejemplos:** 1999 → LIA; 2000 → LIRAa.

### RN-TIPO-002 — Muestra del LIA

En el LIA no hay estratos, barrios ni sorteo. La muestra es una fracción de los inmuebles, distribuida
por todo el territorio urbano:

| Total de inmuebles | % inspeccionado | Regla práctica | Inmuebles programados |
|---|---|---|---|
| `N <= 400` | 100% | inspeccionar todos | `N` |
| `400 < N <= 1500` | 33% | hace uno, salta dos | `round(N × 33 / 100, 0)` |
| `1500 < N < 2000` | 20% | hace uno, salta cuatro | `round(N × 20 / 100, 0)` |

- **Fuente:** SIS (`DBEditTotalImvMunExit`), CEVS-RS. **Certeza:** confirmado.
- **Ejemplos:** 400 → 400; 1000 → 330; 1600 → 320.

---

## AMO — Plan de muestreo del LIRAa (por estrato)

### RN-AMO-001 — Tamaño de la muestra

```
n0 = N < 8100 ? 250 : 450
n  = round(n0 / (1 + n0 / N), 0)
```

donde `N` es el número de inmuebles del estrato.

- **Fuente:** MS-2013 (corrección para población finita, n0 = 450), CEVS-RS y SIS (n0 = 250 por
  debajo de 8.100). **Certeza:** confirmado.
- **Ejemplos:** 500 → 167; 2000 → 222; 8099 → 243; 8100 → 426; 12000 → 434.

### RN-AMO-002 — Fracción de inmuebles inspeccionados en la manzana

En las manzanas sorteadas se inspecciona el 50% de los inmuebles si `N < 8100` (hace uno, salta
uno) y el 20% si `N >= 8100` (hace uno, salta cuatro). El divisor correspondiente es `d = 2` o `d = 5`.

- **Fuente:** MS-2013, CEVS-RS, SIS. **Certeza:** confirmado.

### RN-AMO-003 — Estimación de inmuebles por manzana

`Q` es el número de manzanas del estrato **digitado por el usuario**.

```
B = ceil(round(N / Q, 2))
```

El redondeo es siempre **hacia arriba** (16,3 → 17; 16,0 → 16).

- **Fuente:** SIS (`DBEditNumQuartEstratoExit`). **Certeza:** confirmado.

### RN-AMO-004 — Manzanas que formarán la muestra

```
Qa = round(n / (B / d), 0)
```

- **Fuente:** MS-2013, SIS. **Certeza:** confirmado.
- **Ejemplo (MS-2013):** N = 9000, Q = 350 → n = 429, B = 26, Qa = round(429 / 5,2) = 83.

### RN-AMO-005 — Porcentaje de manzanas muestreadas

`%Q = round(Qa × 100 / Q, 1)`.

- **Fuente:** SIS. **Certeza:** confirmado.

### RN-AMO-006 — Intervalo de muestreo

`IA = round(Q / Qa, 5)`.

- **Fuente:** MS-2013, SIS. **Certeza:** confirmado.
- **Ejemplo (MS-2013):** 350 / 83 = 4,21687.

### RN-AMO-007 — Estratos e inmuebles programados

Los estratos se numeran en secuencia a partir de 1. Los inmuebles programados de cada estrato son
el tamaño de la muestra `n` (RN-AMO-001). El total programado del municipio es la suma de los estratos.

- **Fuente:** SIS. **Certeza:** confirmado (numeración: *probable*).

### RN-AMO-008 — Composición recomendada de los estratos

Los estratos deben tener entre 8.100 y 12.000 inmuebles (ideal ≈ 9.000). Las áreas aisladas o
restantes pueden formar estratos de 2.000 a 8.100 inmuebles. Los puntos estratégicos no entran en
el conteo. El programa oficial **no valida** esos límites; LIRAa App solo debe **alertar**.

- **Fuente:** MS-2013, CEVS-RS. **Certeza:** confirmado (norma); la alerta es decisión de LIRAa App.

---

## SOR — Sorteo de manzanas (por estrato)

### RN-SOR-001 — Manzana inicial

La manzana inicial `IC` es un **entero** sorteado entre 1 y `round(IA, 0)`.

- **Fuente:** SIS (`IC = Random(round(IA)) + Random(2)`, con 0 convertido en 1). **Certeza:** confirmado.
- **Observación:** el MS-2013 habla de un inicio aleatorio decimal entre 0 e IA (ej.: 0,70). El
  programa oficial usa un entero y una distribución no uniforme. LIRAa App adopta un entero
  **uniforme** en `[1, round(IA, 0)]`; el desvío está registrado en el estudio del sistema oficial.

### RN-SOR-002 — Número de barrios del estrato

Antes del sorteo, el usuario informa cuántos barrios forman el estrato. Los barrios se registran
en orden (ítem 1, 2, ...) con nombre y número de manzanas.

- **Fuente:** SIS (pregunta "Informe el número de barrios que se computarán en este estrato").
  **Certeza:** confirmado.

### RN-SOR-003 — Sorteo sistemático continuo entre barrios

Las manzanas de cada barrio se numeran a partir de 1. El sorteo recorre los barrios en el orden de
registro, como si fueran una única secuencia, y el sobrante de un barrio se convierte en el inicio
del siguiente:

```
inicio = IC
para cada bairro (na ordem), com Qb quarteirões:
    se inicio > Qb:
        bairro sem quarteirões sorteados  (ver RN-SOR-004)
        inicio = inicio − Qb              (LIRAa App; ver nota)
        continue
    sorteados = [inicio]
    cur = inicio
    repetir:
        cur = cur + IA
        se cur <= Qb: sorteados.append(trunc(cur))
    até cur > Qb
    inicio = round(cur − Qb, 0); se inicio == 0: inicio = 1
```

Las posiciones se **truncan** (parte entera) y la posición igual al número de manzanas del barrio
**se incluye**.

- **Fuente:** SIS (`SpBtnCalculoQuartClick`). **Certeza:** confirmado.
- **Ejemplo (TCC):** estrato con 30 manzanas, Qa = 3, IA = 10, IC = 4.
  Barrio A (20): 4, 14 → sobrante 24 − 20 = 4. Barrio B (10): 4.
- **Nota:** cuando `inicio > Qb`, el programa oficial **no** descuenta el barrio y el siguiente barrio
  reutiliza el mismo inicio (comportamiento tratado como error; ver el estudio del sistema oficial).
  LIRAa App descuenta `Qb` y mantiene el muestreo sistemático continuo.

### RN-SOR-004 — Barrio sin manzana sorteada

Un barrio sin manzanas sorteadas recibe la observación **"No inspeccionar"** y total 0. Los demás
reciben "Manzanas a trabajar" y la lista de manzanas.

- **Fuente:** SIS. **Certeza:** confirmado.

### RN-SOR-005 — Verificación del estrato

Después de registrar todos los barrios, la suma de las manzanas de los barrios debe ser igual a `Q`
(RN-AMO-003) y el total sorteado debe estar cerca de `Qa`. LIRAa App alerta en los dos sentidos
(por encima y por debajo).

- **Fuente:** SIS (mensaje "El total de manzanas a inspeccionar en el estrato es diferente del n.° de
  manzanas que formarán la muestra. Vuelva a digitar los barrios con los números correctos de
  manzanas"; el programa solo alerta cuando el total supera `Qa`). **Certeza:** confirmado; la
  alerta por debajo es decisión de LIRAa App.

---

## CON — Consolidado (datos de campo)

### RN-CON-001 — Totales por estrato

```
ImoveisAegTotal = ImoveisAegTB + ImoveisAegOutros
ImoveisAlbTotal = ImoveisAlbTB + ImoveisAlbOutros
DepositosAegTotal = A1 + A2 + B + C + D1 + D2 + E
```

El total de depósitos con *Ae. albopictus* se digita (sin clasificación por tipo).

- **Fuente:** SIS. **Certeza:** confirmado.

### RN-CON-002 — Crítica del LIRAa (por estrato)

```
se (DepositosAegTotal + DepositosAlbTotal) >= (ImoveisAegTotal + ImoveisAlbTotal): "OK!"
senão: "Verifique!"
```

- **Fuente:** SIS (`SpBtnCalculoConsolidadoClick`). **Certeza:** confirmado.
- **Observación:** la crítica del LIRAa suma las dos especies, mientras que la del LIA (RN-CON-003)
  es por especie. LIRAa App aplica **las dos verificaciones** en el LIRAa: la combinada, como el
  oficial, y la por especie, como alerta.

### RN-CON-003 — Crítica del LIA (por especie)

Para cada especie (aegypti y albopictus):

```
se Imoveis == 0 e Depositos > 0: "Verifique!"
se Imoveis > 0 e Depositos < Imoveis: "Verifique!"
```

Si no, "OK!". Con "Verifique!", los índices no se calculan. Todos los campos son obligatorios.

- **Fuente:** SIS (`TFormLIA.Button4Click`). **Certeza:** confirmado.

---

## IND — Índices y riesgo

Para un estrato (LIRAa) o para el municipio (LIA), con `Insp` = inmuebles inspeccionados y
`Prog` = inmuebles programados. Todos con `round(x, 1)` y RN-GER-003.

### RN-IND-001 — Índice de Infestación Predial (IIP)

`IIP = ImoveisTotal / Insp × 100`, para aegypti y para albopictus.

- **Fuente:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-002 — Índice de Breteau (IB)

`IB = DepositosTotal / Insp × 100`, para aegypti y para albopictus.

- **Fuente:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-003 — Índice por Tipo de Recipiente (ITR)

`ITR_X = Deposito_X / DepositosAegTotal × 100`, para X en A1, A2, B, C, D1, D2, E (solo aegypti).
En el municipio (LIRAa), el porcentaje usa las sumas de todos los estratos.

- **Fuente:** MS-2013, SIS. **Certeza:** confirmado.

### RN-IND-004 — Pérdida en la muestra

`Perda = (Prog − Insp) / Prog × 100`, y **vacía** si `Insp >= Prog`.

- **Fuente:** SIS (LIRAa). **Certeza:** confirmado. En el LIA el programa oficial no protege el
  cálculo (pérdida negativa posible); LIRAa App aplica la misma regla del LIRAa.

### RN-IND-005 — Porcentajes de inmuebles positivos por tipo

`%TB = ImoveisTB / Insp × 100` y `%Outros = ImoveisOutros / Insp × 100`, por especie.

- **Fuente:** SIS. **Certeza:** confirmado.

### RN-IND-006 — Clasificación de riesgo por el IIP

Sobre el IIP de *Ae. aegypti* redondeado (RN-GER-002):

| IIP | Riesgo |
|---|---|
| `<= 0,9` | Bajo |
| `1,0 a 3,9` | Medio |
| `>= 4,0` | Alto |

Se aplica a cada estrato (LIRAa), al municipio en el LIA y al municipio en la pantalla de estadística.

- **Fuente:** SIS, MS-2013. **Certeza:** confirmado.

### RN-IND-007 — Índices municipales del LIRAa

Los índices del municipio son **razones de las sumas**, no promedios de los estratos:

```
IIP_mun = Σ ImoveisAegTotal / Σ Insp × 100     (idem albopictus)
IB_mun  = Σ DepositosAegTotal / Σ Insp × 100   (idem albopictus)
```

Conteo de estratos por rango de riesgo (RN-IND-006): `N_faixa` y
`%_faixa = N_faixa / total de estratos × 100`, con 1 decimal.

- **Fuente:** SIS (`SpeedButton29Click`). **Certeza:** confirmado.
- **Observación:** el programa oficial formatea `%_faixa` con 2 decimales por un probable error de
  digitación (`'%1f'`); LIRAa App usa 1 decimal **en las pantallas**. En el archivo `.lira`
  (RN-ARQ-001) la app mantiene los 2 decimales, porque el archivo sigue al oficial (ADR-0010).

### RN-IND-008 — Estadística de los estratos

Para el IIP y para el IB de los estratos (aegypti), con `n` estratos:

```
média    = Σx / n
variância = (Σx² − (Σx)² / n) / (n − 1)        (0 se n <= 1)
desvio   = sqrt(variância)                     (0 se variância <= 0)
CV       = desvio / média × 100                (0 se média = 0)
```

Todos con 1 decimal. El riesgo del municipio usa el IIP municipal (RN-IND-007) y los rangos de
RN-IND-006.

- **Fuente:** SIS (`SpeedButton26Click` → `TFormEstatistica`). **Certeza:** confirmado.
- **Observación:** el programa calcula la desviación a partir de la varianza **ya redondeada**;
  LIRAa App usa la varianza sin redondear.

---

## ARQ — Archivos para la SVS

### RN-ARQ-001 — Formato del archivo `.lira` (LIRAa)

Archivo de texto con **32 líneas**, un valor por línea:

| Línea | Contenido |
|---|---|
| 1 | `1` (constante) |
| 2 | `30` (constante) |
| 3 | Nombre del municipio |
| 4 | UF |
| 5 | IIP aegypti (RN-IND-007) |
| 6 | IB aegypti (RN-IND-007) |
| 7 / 8 | Estratos de riesgo bajo: n.° / % |
| 9 / 10 | Estratos de riesgo medio: n.° / % |
| 11 / 12 | Estratos de riesgo alto: n.° / % |
| 13–26 | Criaderos A1, A2, B, C, D1, D2, E: n.° y % de cada uno (RN-IND-003, municipal) |
| 27 | Período de ejecución (texto del registro) |
| 28 | Código IBGE del municipio |
| 29 | IIP albopictus |
| 30 | IB albopictus |
| 31–32 | vacías |

- **Fuente:** SIS (`TFormSVS.SpeedButton1Click`), ejemplo real `Alvarães-AM.lira`. **Certeza:**
  confirmado.
- **Observación:** las líneas 1 y 2 son el número de columnas y de filas de la grilla que usa el
  programa para armar el archivo. En 2024, deducidas por la pantalla, se leyeron como identificador
  y cantidad de líneas.

### RN-ARQ-002 — Codificación del archivo

Windows-1252 (ANSI), salto de línea CRLF, sin BOM. Números decimales con **coma**.

- **Fuente:** ejemplo real (`ã` = `0xE3`, CRLF). **Certeza:** confirmado para codificación y salto
  de línea; *probable* para la coma (el ejemplo solo tiene enteros y el programa usa el separador de
  Windows en portugués).

### RN-ARQ-003 — Nombre del archivo

`<Município>-<UF>.lira` o `<Município>-<UF>.lia`, con el nombre del municipio como en el registro
(ej.: `Alvarães-AM.lira`).

- **Fuente:** SIS, CEVS-RS. **Certeza:** confirmado.

### RN-ARQ-004 — Formato del archivo `.lia` (LIA)

Igual al `.lira` **sin las 6 líneas de riesgo**:

| Línea | Contenido |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | Municipio / UF |
| 5 / 6 | IIP / IB aegypti |
| 7–20 | Criaderos A1…E: n.° y % (ITR) |
| 21 / 22 | Período / Código IBGE |
| 23 / 24 | IIP / IB albopictus |
| 25–32 | vacías |

- **Fuente:** SIS (`TFormLIA.Button7Click`). **Certeza:** confirmado.

### RN-ARQ-005 — Código IBGE en el archivo

El código del municipio va con **6 dígitos**, sin el dígito verificador: con 7 dígitos,
`trunc(código / 10)` (ej.: `1300029` → `130002`).

- **Fuente:** ejemplo real `Alvarães-AM.lira` (`130002`) y registro de municipios de la app
  (`1300029`). **Certeza:** confirmado para el ejemplo.

---

## NEC — Planificación de necesidades

Funcionalidad fuera del alcance del TCC (2024), registrada para completar.

Entradas digitadas (valores de convención entre paréntesis, **no** fijos en el programa): rendimiento
de inmuebles por agente por día `R` (25), exámenes de larva por hora por técnico `EL` (100), promedio
de larvas por tubito `ML` (10), horas de trabajo `H` (6). `S` = suma de los inmuebles programados.

### RN-NEC-001 — Agentes o días

- Informando los días `D`: `Agentes = round(S / R / D, 0)`.
- Informando los agentes `A`: `Dias = round(S / R / A, 0)`.
- `Supervisores = round(Agentes / 10, 0)`.

### RN-NEC-002 — Laboratorio

```
TubitosPorHora = EL / ML
TubitosPorDia  = TubitosPorHora × H
Tecnicos       = round((S / 10) / TubitosPorDia / Dias, 0); se 0, então 1
```

- **Observación:** en una de las ramas el programa oficial divide por `Dias` dos veces (*probable*
  error); LIRAa App usa la fórmula de arriba.

### RN-NEC-003 — Material

`BoletinsDiarios = Dias × Agentes × 2` y `Tubitos = Dias × 5 × Agentes`.

- **Fuente (NEC):** SIS (`TFormCalcNecessidades`), CEVS-RS. **Certeza:** confirmado, salvo donde
  se indica.
