# Funcionalidade: API de envios no DynamoDB

- **Status:** Implementada no `liraa-backend-serverless` e no `liraa-app` (2026-11-28) e publicada na AWS.
- **Base:** [ADR-0014](../../adr/0014-dynamodb-no-lugar-do-mongodb-atlas.md) (DynamoDB no lugar do
  MongoDB Atlas); [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa por município).
- **Contrato:** `liraa-backend-serverless/infra/openapi.yaml`.

> Desde a [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md), cada envio pertence a uma
> organização e as chaves levam a organização e o território (`ORG#<org>#MUN#BR1302603`,
> `ORG#<org>#REG#BR13`, `ORG#<org>#ANO#BR#2026`, `ORG#<org>#MAPA#BR#2026`). A listagem pede `org` e
> `pais` (ou `regiao`/`municipio`), e o acesso segue os papéis da [spec de organizações](organizacoes.md).
> Onde abaixo se lê IBGE e UF, vale o território; `municipio_uf` e `municipio_ibge` seguem como
> atalhos do Brasil.

## F-API-001 — Gravar um envio

A Lambda de processamento recebe o envio já validado (fila SQS) e grava:

- o **envio** com um id novo, o registro, os dados de recebimento e o resumo (índices,
  classificações, criadouros, ponto do município). Datas ficam como texto ISO 8601;
- o **resumo atual do ciclo** do município (`MAPA#<pais>#<ano>` da organização), só se o envio for o mais recente do
  município naquele ano (pela data de início do período). Um envio mais antigo que chegue depois
  não substitui um mais novo.

O id do envio vem da validação: se a fila entregar a mesma mensagem de novo, o envio não é gravado
outra vez nem gera outro aviso.

O corpo do `POST /liraa` tem só os campos do resumo da calculadora, a organização e o território.
Campo fora disso, texto com mais de 200 caracteres, mais de 20 classificações ou de 50 recipientes,
ou corpo acima de **32 KB**: 400.

**Critérios de aceite:**

1. Dois envios do mesmo município e ano, gravados fora de ordem, deixam no `MAPA#<pais>#<ano>` da organização o de
   período mais recente.
2. Datas do resumo são gravadas como texto, não como objeto `Date`.
3. A mesma mensagem processada duas vezes deixa um envio só.
4. Um corpo com um campo a mais, ou sem a lista de recipientes, responde 400.

## F-API-002 — Listar envios (área administrativa)

`GET /liraa?org=<id>` (dono ou gestor da organização, F-ORG-005), com `pais`, `regiao` ou
`municipio` (ao menos um; sem nenhum, responde 400) e os filtros:

| Parâmetro | Uso |
|---|---|
| `org` | Organização (obrigatório) |
| `pais`, `regiao`, `municipio` | Território: `BR`, `BR13`, `BR1302603`, `HN0801` (ao menos um) |
| `municipio_ibge`, `municipio_uf` | Atalhos do Brasil para `municipio` e `regiao` |
| `periodo_inicio`, `periodo_fim` | Intervalo da data de início do período (`AAAA-MM-DD`), de até 5 anos do calendário; sem eles, o ano atual. Data em outro formato, início depois do fim ou intervalo maior: 400 |
| `sort` | `periodo_inicio` (crescente) ou `-periodo_inicio` (decrescente, padrão) |
| `limit` | Itens por página, de 1 a 100 (padrão 10) |
| `cursor` | Valor devolvido pela página anterior, para buscar a seguinte |

Resposta: `{ "results": [...], "limit": 10, "cursor": "..." | null }`. Cada item tem `_id`, que é
o id usado para apagar. `cursor` nulo quer dizer que não há mais páginas. **Não há total nem
`offset`**: o DynamoDB não conta sem ler os itens (ADR-0014).

Sem UF nem município, a lista percorre os anos do intervalo, um por vez, na ordem pedida.

**Critérios de aceite:**

1. Com `limit=2` e 5 envios, três chamadas seguindo o `cursor` devolvem 2, 2 e 1 envios, e a
   última traz `cursor` nulo.
2. Um intervalo de 2023 a 2024 sem UF lista os envios dos dois anos, em ordem.
3. `cursor` inválido, ou de outra consulta, responde 400.

## F-API-003 — Apagar um envio

`DELETE /liraa/{id}` (dono ou gestor da organização do envio), com o `_id` no formato
`<org>.<municipio>.<periodo_inicio>.<uuid>`. Se o envio apagado era o que estava no resumo do
município (`MAPA#<pais>#<ano>` da organização), o resumo passa a ser o do envio mais recente que sobrou naquele ano, ou some se não
sobrar nenhum.

**Critério de aceite:** apagar o envio mais recente de um município faz o `MAPA#<pais>#<ano>` da organização apontar
para o anterior.

## F-API-004 — Lista da área administrativa no app

A tela `levantamentos/admin` troca as páginas "Anterior / Próxima" por **"Carregar mais"**, que
acrescenta a página seguinte à lista. Mudar um filtro recomeça a lista.
