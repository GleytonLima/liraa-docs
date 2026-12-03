# Funcionalidade: painel de risco dos envios

- **Status:** Aprovada e implementada no `liraa-app` em 2026-12-03.
- **Base:** [organizações](organizacoes.md) (F-ORG-005, F-ORG-008); [API de envios](api-envios.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa de risco);
  [ADR-0018](../../adr/0018-organizacoes-multi-tenant.md); RN-IND-006 e RN-IND-007.

## Contexto

Na tela de envios, dono e gestor da organização veem uma lista de cartões, um por envio. Com dezenas
de municípios, a lista não responde o que interessa: **onde está o risco agora** e **se está
melhorando**. O painel responde isso na própria tela, com os mesmos filtros, sem rota nova no
servidor: o app busca os envios como no CSV (F-ORG-008) e calcula no aparelho.

## F-PNL-001 — Abas "Envios" e "Painel"

1. Abaixo dos filtros (país, estado ou região, município, ano), duas abas: **Envios** (a lista de
   hoje) e **Painel**. Os filtros valem para as duas.
2. Ao abrir o Painel, o app busca **todos** os envios dos filtros (de 100 em 100, até 5.000, como
   no CSV), com o loading padrão. Mudar um filtro com o Painel aberto busca de novo.
3. Falha: aviso com "Tentar de novo". Sem envios: o mesmo aviso de lista vazia.

## F-PNL-002 — Ciclo e último envio por município

1. **Ciclo** é o mês do início do período (`periodo_inicio`). Um campo "Ciclo" lista os ciclos dos
   envios carregados, do mais recente para o mais antigo; começa no mais recente.
2. No ciclo, vale o **último envio de cada município** (maior data de recebimento). Envios repetidos
   não contam duas vezes.
3. O risco do município é a faixa do IIP *aegypti* municipal (RN-IND-006, RN-IND-007), pela função
   `classificarRiscoIIP` da calculadora. Envio sem IIP fica "sem IIP".

## F-PNL-003 — Risco no ciclo

1. Contagem de municípios por risco: **Alto**, **Médio**, **Baixo** (e "sem IIP", se houver), cada
   um com a cor, o nome da faixa e o número.
2. Tabela dos municípios do ciclo, do maior IIP para o menor: município, UF, período, IIP, IB e o
   risco como etiqueta (texto + cor). É a forma acessível do mapa.

## F-PNL-004 — Mapa do estado (só Brasil, por enquanto)

1. Com um **estado** escolhido, o mapa mostra os municípios dele coloridos pelo risco do ciclo;
   município sem envio no ciclo em cinza ("sem envio").
2. Passar o mouse sobre um município mostra nome, IIP e risco. A legenda traz as faixas e quantos
   municípios há em cada uma.
3. Com "Todos" os estados, o lugar do mapa diz para escolher um estado. Fora do Brasil, diz que o
   mapa por enquanto é só do Brasil (a tabela continua).
4. Malha: **malha municipal do IBGE** (API de malhas v3, qualidade mínima, TopoJSON), um arquivo
   por UF em `assets/malhas/<UF>.json`, guardado pelo PWA quando aberto pela primeira vez. Crédito
   na tela: "Malha municipal: IBGE".

## F-PNL-005 — Evolução do IIP

1. Com um **município** escolhido: linha do IIP em cada ciclo do ano, com as faixas de risco ao
   fundo (limites 1,0 e 4,0).
2. Sem município: barras empilhadas por ciclo com quantos municípios ficaram em cada risco.
3. Uma tabela com os mesmos números fica logo abaixo, recolhida ("Ver tabela").

## F-PNL-006 — Recipientes

Barras horizontais com a parte de cada tipo de recipiente (A1, A2, B, C, D1, D2, E) entre os
recipientes positivos para *Ae. aegypti*, somados nos envios do ciclo (último por município). Cada
barra tem o nome do tipo, a porcentagem e a quantidade.

## Regras de leitura

- Cores do risco: verde (Baixo), âmbar (Médio), vermelho (Alto), cinza claro (sem envio). A cor
  nunca vem sozinha: sempre com o nome da faixa, na legenda, na dica e na tabela.
- Números no formato do idioma (vírgula ou ponto decimal), com 1 casa.
- Telas de 375 px: tudo em uma coluna, sem rolagem lateral; a tabela vira blocos.

## Critérios de aceite

1. Dois envios do mesmo município no mesmo ciclo contam uma vez, pelo mais recente.
2. IIP 0,9 é Baixo, 1,0 é Médio e 4,0 é Alto.
3. Com um estado escolhido, todo município do estado aparece no mapa; os sem envio, em cinza.
4. A soma da contagem por risco é o número de linhas da tabela.
