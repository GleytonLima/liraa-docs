# Funcionalidad: API de envíos en DynamoDB

- **Estado:** Implementada en `liraa-backend-serverless` y en `liraa-app` (2026-11-28) y publicada en AWS.
- **Base:** [ADR-0014](../../adr/0014-dynamodb-no-lugar-do-mongodb-atlas.md) (DynamoDB en lugar de
  MongoDB Atlas); [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa por municipio).
- **Contrato:** `liraa-backend-serverless/infra/openapi.yaml`.

> Desde la [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md), cada envío pertenece a una
> organización y las claves llevan la organización y el territorio (`ORG#<org>#MUN#BR1302603`,
> `ORG#<org>#REG#BR13`, `ORG#<org>#ANO#BR#2026`, `ORG#<org>#MAPA#BR#2026`). El listado pide `org` y
> `pais` (o `regiao`/`municipio`), y el acceso sigue los roles de la [spec de organizaciones](organizacoes.md).
> Donde abajo se lee IBGE y UF, vale el territorio; `municipio_uf` y `municipio_ibge` siguen como
> atajos de Brasil.

## F-API-001 — Grabar un envío

La Lambda de procesamiento recibe el envío ya validado (cola SQS) y graba:

- el **envío** con un id nuevo, el registro, los datos de recepción y el resumen (índices,
  clasificaciones, criaderos, punto del municipio). Las fechas quedan como texto ISO 8601;
- el **resumen actual del ciclo** del municipio (`MAPA#<pais>#<ano>` de la organización), solo si el envío es el más reciente del
  municipio en ese año (por la fecha de inicio del período). Un envío más antiguo que llegue después
  no reemplaza a uno más nuevo.

El id del envío viene de la validación: si la cola entrega el mismo mensaje de nuevo, el envío no se
graba otra vez ni genera otro aviso.

El cuerpo del `POST /liraa` tiene solo los campos del resumen de la calculadora, la organización y el
territorio. Un campo fuera de eso, un texto de más de 200 caracteres, más de 20 clasificaciones o de
50 recipientes, o un cuerpo de más de **32 KB**: 400.

**Criterios de aceptación:**

1. Dos envíos del mismo municipio y año, grabados fuera de orden, dejan en el `MAPA#<pais>#<ano>` de la organización el de
   período más reciente.
2. Las fechas del resumen se graban como texto, no como objeto `Date`.
3. El mismo mensaje procesado dos veces deja un solo envío.
4. Un cuerpo con un campo de más, o sin la lista de recipientes, responde 400.

## F-API-002 — Listar envíos (área administrativa)

`GET /liraa?org=<id>` (propietario o gestor de la organización, F-ORG-005), con `pais`, `regiao` o
`municipio` (al menos uno; sin ninguno, responde 400) y los filtros:

| Parámetro | Uso |
|---|---|
| `org` | Organización (obligatorio) |
| `pais`, `regiao`, `municipio` | Territorio: `BR`, `BR13`, `BR1302603`, `HN0801` (al menos uno) |
| `municipio_ibge`, `municipio_uf` | Atajos de Brasil para `municipio` y `regiao` |
| `periodo_inicio`, `periodo_fim` | Intervalo de la fecha de inicio del período (`AAAA-MM-DD`), de hasta 5 años del calendario; sin ellos, el año actual. Fecha en otro formato, inicio después del fin o intervalo mayor: 400 |
| `sort` | `periodo_inicio` (ascendente) o `-periodo_inicio` (descendente, por defecto) |
| `limit` | Ítems por página, de 1 a 100 (por defecto 10) |
| `cursor` | Valor devuelto por la página anterior, para buscar la siguiente |

Respuesta: `{ "results": [...], "limit": 10, "cursor": "..." | null }`. Cada ítem tiene `_id`, que es
el id usado para borrar. `cursor` nulo quiere decir que no hay más páginas. **No hay total ni
`offset`**: DynamoDB no cuenta sin leer los ítems (ADR-0014).

Sin UF ni municipio, la lista recorre los años del intervalo, uno a la vez, en el orden pedido.

**Criterios de aceptación:**

1. Con `limit=2` y 5 envíos, tres llamadas siguiendo el `cursor` devuelven 2, 2 y 1 envíos, y la
   última trae `cursor` nulo.
2. Un intervalo de 2023 a 2024 sin UF lista los envíos de los dos años, en orden.
3. `cursor` inválido, o de otra consulta, responde 400.

## F-API-003 — Borrar un envío

`DELETE /liraa/{id}` (propietario o gestor de la organización del envío), con el `_id` en el formato
`<org>.<municipio>.<periodo_inicio>.<uuid>`. Si el envío borrado era el que estaba en el resumen del
municipio (`MAPA#<pais>#<ano>` de la organización), el resumen pasa a ser el del envío más reciente que quedó en ese año, o desaparece si no
queda ninguno.

**Criterio de aceptación:** borrar el envío más reciente de un municipio hace que el `MAPA#<pais>#<ano>` de la organización apunte
al anterior.

## F-API-004 — Lista del área administrativa en la app

La pantalla `levantamentos/admin` cambia las páginas "Anterior / Siguiente" por **"Cargar más"**, que
agrega la página siguiente a la lista. Cambiar un filtro reinicia la lista.
