# Funcionalidade: organizações (multi-tenant self-service)

- **Status:** Implementada em 2026-12-02 no `liraa-backend-serverless` e no `liraa-app` (inclui F-ORG-008).
- **Base:** [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); [API de envios](api-envios.md);
  [conta](conta.md); [perfil de país](perfil-pais.md) (F-PAIS-004).

## Contexto

Cada envio ao servidor pertence a uma organização (uma secretaria, uma regional, um curso). Quem
cria a organização é dona dela e convida a equipe por link. Uma organização não vê os dados de
outra. Usar o app sem conta continua igual: a organização só importa para enviar e para o painel.

## Papéis

| | Dono | Gestor | Agente |
|---|---|---|---|
| Enviar levantamentos | Sim | Sim | Sim |
| Painel de envios e apagar envio | Sim | Sim | Não |
| Convidar | Qualquer papel | Gestor ou agente | Não |
| Ver membros e convites; revogar convite | Sim | Sim | Não |
| Mudar papel de alguém, tornar dono | Sim | Não | Não |
| Remover membro | Qualquer um | Só agentes | Não |
| Renomear e apagar a organização | Sim | Não | Não |
| Sair da organização | Sim, se não for o único dono | Sim | Sim |

A organização **nunca fica sem dono**: não dá para rebaixar, remover ou tirar o último dono.

## F-ORG-001 — Criar organização

Qualquer pessoa logada cria uma organização com **nome** (3 a 80 caracteres), **país principal**
(só o filtro inicial do painel; envios de qualquer país são aceitos) e a marca **treinamento**
(opcional, mostrada como etiqueta). Quem cria vira dona e a organização passa a ser a ativa. Cada
conta pode ser dona de até 10 organizações.

**Critério de aceite:** uma conta nova, sem grupo nenhum no Cognito, cria "SES Colômbia
(treino)", e o envio de um levantamento de Medellín já funciona.

## F-ORG-002 — Organização ativa

O app guarda neste aparelho qual organização está ativa e a mostra no menu da conta. Envio e painel
usam a ativa. Com uma só, ela é a ativa; ao entrar numa nova pelo convite, a nova vira a ativa.

## F-ORG-003 — Convites por link

1. Dono ou gestor gera um link `https://liraa.maolabs.com.br/convite/<código>` com o papel e
   validade de **7 dias**. O link serve para várias pessoas até vencer ou ser revogado.
2. Quem abre o link vê o nome da organização e o papel; sem login, entra primeiro e volta ao convite.
   Link com código fora do formato mostra "Convite inválido ou vencido" sem consultar o servidor.
   Ao aceitar, vira membro com aquele papel. Quem já é membro continua com o papel que tem.
3. Dono e gestor veem os convites ativos e podem revogar.
4. Quem entra gera o aviso "entrou na organização" para donos e gestores que o ligaram
   ([notificações](notificacoes.md), F-NOT-002).
5. O convite vale enquanto quem o criou puder criá-lo: se a pessoa sai da organização (ou exclui a
   conta), os convites dela são revogados; se o papel dela muda, são revogados os que o papel novo
   não permite criar (um gestor que vira agente perde todos; um dono que vira gestor, os de dono).

**Critérios de aceite:**

1. Um gestor não consegue gerar convite de dono (400).
2. Convite vencido ou revogado mostra "Convite inválido ou vencido" e não dá entrada.
3. Depois que quem criou o convite sai da organização, o convite mostra "Convite inválido ou vencido".

## F-ORG-004 — Membros

Dono e gestor veem nome, e-mail e papel de cada membro. O dono muda papéis (inclusive torna
outro membro dono, para férias e afastamentos) e remove membros; o gestor remove agentes.
Qualquer um sai da organização, menos o único dono.

**Critérios de aceite:** com dois donos, um rebaixa o outro a gestor; com um só, rebaixar o último
dono responde 409. Se os dois donos deixam de ser donos ao mesmo tempo, um deles recebe 409 e a
organização continua com dono.

**Avisos da organização.** Dono e gestor escrevem avisos para a equipe na página da organização,
para mandar na hora ou agendar (uma vez, toda semana ou todo mês), escolhendo os papéis que recebem
([notificações](notificacoes.md), F-NOT-004).

## F-ORG-005 — Envio e painel

1. O envio leva o `organizacao` (id) e o território (F-TER abaixo). O servidor confere que a pessoa
   é membro dessa organização; senão, 403.
2. O painel (`GET /liraa?org=<id>`) e apagar envio exigem dono ou gestor da organização. Filtros:
   país, região ou município (ao menos um) e ano, como na [API de envios](api-envios.md).
3. Apagar a organização (dono, com confirmação digitando o nome) apaga os envios, os membros e os
   convites dela.

## F-ORG-008 — Baixar os envios em CSV

No painel de envios, dono e gestor tocam em **Baixar CSV**: o app busca **todas** as páginas dos
filtros atuais (organização, país, região, município e ano; de 100 em 100, até 5.000 envios) e monta
o arquivo no aparelho, sem rota nova no servidor.

- Uma linha por envio: país, estado ou região, município, código do município (`BR1302603`,
  `HN0801`), tipo, início, fim, IIP e IB de *Ae. aegypti* e *Ae. albopictus*, estratos por risco
  (baixo, médio, alto), recipientes A1 a E, enviado em e enviado por ("(conta excluída)" quando a
  conta foi excluída, F-CONTA-001).
- Cabeçalho no idioma do app. Em português e espanhol, `;` e vírgula decimal (o Excel dessas regiões
  abre direto); em inglês, `,` e ponto. UTF-8 com BOM, datas `AAAA-MM-DD`, números com até 4 casas.
- Nome: `liraa-envios-<organizacao>-<pais>-<ano>.csv`, sem acentos nem espaços.
- Texto que começa com `=`, `+`, `-`, `@`, tab ou retorno vai com um apóstrofo na frente, para a
  planilha mostrar o texto em vez de tratá-lo como fórmula. Números ficam como estão.
- Sem envios nos filtros, avisa em vez de baixar um arquivo vazio; com falha, avisa e nada é baixado.

## F-TER — Território do envio

| Nível | Brasil | Demais países |
|---|---|---|
| País | `BR` | sigla ISO: `HN`, `CO`… |
| Região | `BR` + 2 primeiros dígitos do IBGE: `BR13` | P-code da região: `HN08` |
| Município | `BR` + IBGE: `BR1302603` | P-code do município: `HN0801` |

O app envia `pais` e, fora do Brasil, `municipio_codigo` e `regiao_codigo`. O servidor confere que
o município começa pela região e a região pelo país (senão, 400). Sem `pais`, é Brasil.

## F-ORG-006 — Exclusão de conta

Antes de excluir, o servidor confere se a pessoa é a **única dona** de alguma organização. Se for,
responde 409 com os nomes, e o app pede para tornar outro membro dono ou apagar a organização. Se não
for, sai de todas as organizações, anonimiza os envios e apaga o login ([F-CONTA-001](conta.md)).

## F-ORG-007 — Migração

O script `liraa-backend-serverless/lambda/scripts/migrar-organizacao.js` cria a organização do
mantenedor (dono pelo `sub` do Cognito) e passa para ela os envios antigos (chaves só com o IBGE).
Rodar uma vez depois do deploy; pode ser repetido sem efeito.
