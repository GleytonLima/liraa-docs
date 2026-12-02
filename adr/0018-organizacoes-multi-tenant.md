# ADR-0018: Organizações self-service como inquilinos (multi-tenant)

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O servidor foi feito para um só "dono": todo envio é de um município do IBGE (chave `MUN#<ibge>`) e
qualquer pessoa do grupo `admin-group` vê e apaga os envios do país inteiro. Com o perfil de país
([ADR-0016](0016-perfil-de-pais.md)), o app passou a atender outros países da América Latina, mas o
envio ao servidor ficou só no Brasil (F-PAIS-004), porque não havia como separar os dados.

A primeira ideia foi separar por **território** (cada pessoa com um escopo: país, estado ou
município, dado pelo mantenedor). Ela tem um porteiro: alguém de fora precisa pedir acesso e esperar.
O objetivo é outro: uma secretaria da Colômbia (ou um curso de capacitação) cria a sua organização,
vira dona na hora e convida a equipe, sem pedir nada a ninguém. Pode ter uma organização de
treinamento e outra com os dados reais.

## Decisão

1. O inquilino é a **organização**. Qualquer pessoa logada cria uma e vira **dona**. Os envios
   pertencem a uma organização e só os membros dela os veem. Duas organizações podem ter envios do
   mesmo município sem conflito: uma não enxerga a outra.
2. Papéis por organização: **dono** (tudo, inclusive promover outros a dono e apagar a organização),
   **gestor** (painel, apagar envios, convidar gestores e agentes) e **agente** (só envia). Uma
   organização pode ter vários donos e nunca fica sem nenhum.
3. Entrada por **link de convite** com papel e validade, gerado por dono ou gestor e mandado por
   qualquer meio (WhatsApp, e-mail). Não há aprovação do mantenedor.
4. Organizações, membros e convites ficam no próprio DynamoDB. Os grupos do Cognito deixam de
   controlar o envio e o painel: não servem para cadastro aberto (só o console os altera).
5. O território continua nos envios, para filtrar e no mapa: código `BR` + IBGE no Brasil
   (`BR1302603`) e o P-code nos demais países (`HN0801`), com a região (`BR13`, `HN08`) e o país.
   As chaves levam a organização na frente: `ORG#<org>#MUN#<município>`, `ORG#<org>#REG#<região>`,
   `ORG#<org>#ANO#<país>#<ano>` e `ORG#<org>#MAPA#<país>#<ano>`. Tabela e índices não mudam.
6. O envio fora do Brasil é liberado (o arquivo `.lira`/`.lia` continua só no Brasil). Os envios
   antigos vão para uma organização do mantenedor por um script de migração.

## Alternativas consideradas

- **Escopo territorial com grupos do Cognito** (primeira versão desta ADR): isola bem, mas depende
  do mantenedor para cada pessoa e impede organizações de treinamento ou paralelas no mesmo
  território.
- **Inquilino por país**: não permite mais de uma organização por país nem treinamento.
- **Aprovação do primeiro dono de cada país**: protege contra quem se passa por um órgão, mas não
  há o que proteger: uma organização só vê os próprios dados.
- **Convite por e-mail**: exige o Amazon SES (liberação e custo); o link resolve sem isso.

## Consequências

- Positivas: qualquer secretaria ou curso começa a usar sem esperar ninguém; equipes se organizam
  sozinhas; o mantenedor não vira gargalo.
- Negativas / custos: cada requisição consulta a filiação no DynamoDB; telas novas (organizações,
  convite); a exclusão de conta precisa tratar quem é o único dono.
- Riscos: criação em massa de organizações (limite de organizações por conta); um link de convite
  vazado dá entrada até vencer ou ser revogado (validade curta e revogação). Não há "visão
  nacional" entre organizações: se um dia o ministério quiser consolidar, será por adesão, em nova
  decisão.

## Referências

- Spec: [organizações](../specs/funcionalidades/organizacoes.md); [API de envios](../specs/funcionalidades/api-envios.md);
  [conta](../specs/funcionalidades/conta.md).
- [ADR-0007](0007-autenticacao-com-cognito.md), [ADR-0014](0014-dynamodb-no-lugar-do-mongodb-atlas.md), [ADR-0016](0016-perfil-de-pais.md).
