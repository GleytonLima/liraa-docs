# ADR-0014: Trocar o MongoDB Atlas pelo Amazon DynamoDB

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova
- **Substitui:** [ADR-0006](0006-mongodb-atlas-e-charts.md) (MongoDB Atlas e MongoDB Charts)

## Contexto

Os envios do LIRAa ficam num cluster gratuito do MongoDB Atlas ([ADR-0006](0006-mongodb-atlas-e-charts.md)).
O Atlas **pausa o cluster gratuito depois de 30 dias sem atividade** (documentação atual; páginas
antigas falavam em 60). Pausado, ele não lê nem grava, e só volta quando alguém o retoma no painel
do Atlas: uma conexão pelo driver não basta. Isso aconteceu em 2026 e deixou o backend fora do ar.
Um sistema que cada município usa poucas vezes por ano vai ficar parado por mais de 30 dias com
frequência.

O Atlas foi escolhido por causa do **MongoDB Charts**, que gerava os dashboards lendo o mesmo
cluster. A [ADR-0013](0013-mapa-de-risco-por-municipio.md) já leva o mapa de risco para dentro do
app, o que tira o principal motivo de depender do Atlas.

O uso do banco pelo backend é pequeno (`liraa-backend-serverless/lambda/adapters/database-adapter.js`):

- **gravar** cada envio validado, com um resumo (índices, classificações, criadouros, ponto do
  município), na Lambda de processamento;
- **listar** para a área administrativa, filtrando por UF, código IBGE e período, ordenando pelo
  período, com página (`skip`/`limit`) e total;
- **apagar** um envio pelo id.

O volume também é pequeno: cada envio é agregado e tem poucos KB. Mesmo com os 5.570 municípios
enviando 6 ciclos por ano, são cerca de 33 mil itens e menos de 100 MB por ano.

O resto do backend já está na AWS (API Gateway, Lambdas, SNS, SQS, Cognito), descrito em Terraform
([ADR-0005](0005-backend-serverless-na-aws.md)). Hoje as Lambdas guardam usuário e senha do Atlas
em variáveis de ambiente, e usam o runtime `nodejs14.x`, que a AWS já descontinuou.

## Decisão

Gravaremos os envios numa tabela do **Amazon DynamoDB** criada pelo Terraform do
`liraa-backend-serverless`, com acesso pelas permissões IAM das Lambdas, e deixaremos de usar o
MongoDB Atlas e o MongoDB Charts. Os dashboards e o mapa passam a ser telas do app
([ADR-0013](0013-mapa-de-risco-por-municipio.md)), alimentadas pela API.

### Modelo da tabela `liraa-levantamentos`

Uma tabela só, com chaves desenhadas a partir das consultas acima:

| Item | PK | SK | Uso |
|---|---|---|---|
| Envio | `MUN#<ibge>` | `ENVIO#<periodo_inicio>#<id>` | O envio completo e o resumo; lista os envios de um município |
| Resumo atual do ciclo | `MAPA#<ano>` | `<ibge>` | O resumo do envio mais recente de cada município no ano, sobrescrito a cada envio; alimenta o mapa e os dashboards com uma consulta |

Índices secundários globais (GSI) no item de envio:

| Índice | PK | SK | Uso |
|---|---|---|---|
| `por-uf` | `UF#<uf>` | `<periodo_inicio>#<ibge>` | Lista por UF, com intervalo de período e ordem |
| `por-ano` | `ANO#<ano de periodo_inicio>` | `<periodo_inicio>#<ibge>` | Lista geral por ano, com intervalo de período e ordem |

- **Id do envio:** gerado no processamento; a API de exclusão recebe a chave do item (PK e SK
  codificadas), sem precisar de busca.
- **Capacidade:** modo provisionado com pouca capacidade (por exemplo, 5 de leitura e 5 de escrita
  na tabela e nos índices), dentro da camada gratuita permanente (25 GB, 25 unidades de leitura e
  25 de escrita). O modo sob demanda custaria centavos neste volume, mas não tem as requisições
  gratuitas.

## Alternativas consideradas

- **Continuar no Atlas, com uma Lambda agendada que acesse o banco toda semana** — evita a pausa
  com uma mudança mínima, mas mantém a senha nas Lambdas, o limite de 512 MB da camada gratuita, um
  serviço fora da AWS criado à mão e uma regra de pausa que o fornecedor já mudou uma vez.
- **Atlas pago (camada Flex ou dedicada)** — não pausa, mas cria custo fixo mensal para um projeto
  sem orçamento.
- **Amazon RDS / Aurora Serverless (PostgreSQL)** — consultas livres, mas o RDS não tem camada
  gratuita permanente e o Aurora Serverless cobra pela capacidade mínima; volta ao modelo de 2022 que
  a [ADR-0005](0005-backend-serverless-na-aws.md) abandonou.
- **Gravar os envios como arquivos JSON no S3** — barato e sem pausa, mas a listagem com filtros
  exigiria um índice próprio ou o Athena, mais peças do que uma tabela.

## Consequências

- **Positivas:**
  - O backend não fica mais fora do ar por inatividade.
  - Tudo na mesma conta AWS e no mesmo Terraform; sem cadastro manual no Atlas.
  - Sem senha de banco nas Lambdas: o acesso é pela permissão IAM de cada função.
  - 25 GB grátis sem prazo, contra 512 MB do Atlas gratuito.
- **Negativas / custos:**
  - **Consultas fixas:** só valem as consultas previstas nas chaves. Um filtro novo pede um índice
    novo ou uma leitura maior.
  - **Sem `skip` nem total barato:** a lista da área administrativa
    (`liraa-app/src/app/levantamento/listar-admin.page.ts`) passa de páginas numeradas para
    "Carregar mais", com o cursor que o DynamoDB devolve. O total, se for mantido, é uma contagem
    que lê os itens do filtro.
  - **Sem o MongoDB Charts:** os dashboards públicos do TCC deixam de existir até o app ter as
    telas da ADR-0013.
  - **Limite de 400 KB por item:** cabe o envio agregado de hoje; se um dia o envio levar estratos
    e bairros completos, eles vão para o S3 e o item guarda o endereço.
- **O que passa a ser necessário:**
  1. Atualizar o runtime das Lambdas de `nodejs14.x` para uma versão suportada e usar o AWS SDK v3
     (`@aws-sdk/client-dynamodb` e `@aws-sdk/lib-dynamodb`), que já vem nos runtimes atuais.
  2. Criar a tabela, os dois índices e as permissões no Terraform; remover as variáveis
     `MONGODB_*` e o `secrets.tf` comentado.
  3. Reescrever `database-adapter.js` mantendo as mesmas funções (`inserirDocumento`,
     `listarLevantamentos`, `deletarLevantamento`) e acrescentar a gravação do item `MAPA#<ano>`.
  4. Trocar a paginação da API (`offset` por `cursor`) e da tela de administração.
  5. Não há dados a migrar: o banco do Atlas está vazio desde a pausa. Se houver envios até a
     troca, exportá-los do Atlas e regravá-los com um script único.
  6. Marcar a [ADR-0006](0006-mongodb-atlas-e-charts.md) como substituída por esta (feito na aceitação).

## Atualização (2026-12-02)

Todos os passos foram feitos (Lambdas em `nodejs22.x`, tabela em `infra/dynamodb.tf`, paginação
por cursor, sem total). A [ADR-0018](0018-organizacoes-multi-tenant.md) pôs a organização na frente
de todas as chaves e trocou `UF#` por região (`REG#`): `ORG#<org>#MUN#<município>`,
`ORG#<org>#REG#<região>`, `ORG#<org>#ANO#<país>#<ano>` e `ORG#<org>#MAPA#<país>#<ano>`. A tabela e
os índices (`por-uf`, `por-ano`) continuam os mesmos.

## Referências

- `liraa-backend-serverless/lambda/adapters/database-adapter.js`,
  `lambda/gerenciar-levantamentos.js`, `lambda/processador.js`, `infra/*.tf`.
- `liraa-app/src/app/levantamento/listar-admin.page.ts`.
- [Atlas: pausar e encerrar clusters](https://mongodb.com/docs/atlas/pause-terminate-cluster/).
- [Atlas: limites da camada gratuita](https://mongodb.com/docs/atlas/reference/free-shared-limitations/).
- [Preços do DynamoDB](https://aws.amazon.com/dynamodb/pricing/) e
  [camada gratuita de bancos de dados da AWS](https://aws.amazon.com/free/database/).
