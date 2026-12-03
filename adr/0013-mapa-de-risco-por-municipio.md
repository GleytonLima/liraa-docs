# ADR-0013: Mapa de risco por município, sem mapa de quarteirões

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

Os gestores regionais, estaduais e federais recebem os resultados do LIRAa de centenas de
municípios e precisam ver de relance onde está o risco. O dashboard do TCC (2024) tinha um mapa de
calor no MongoDB Charts ([ADR-0006](0006-mongodb-atlas-e-charts.md)).

Foram considerados três tipos de mapa:

| Mapa | Para quem | Valor | Dado disponível |
|---|---|---|---|
| Risco por município | Regional, estado, Ministério | Alto | Sim: malha municipal pública do IBGE, ligada pelo código IBGE que todo envio já tem |
| Contorno do próprio município | Coordenador | Baixo | Sim |
| Quarteirões sorteados | Coordenador e agentes | Alto | **Não**: o IBGE não publica quarteirões; os municípios os têm em mapas próprios, muitas vezes em papel |

## Decisão

1. O app terá um **mapa coroplético de risco por município**, na área de envios recebidos
   (usuários do grupo `admin-group`), colorido pela classificação do IIP *aegypti* do último envio
   de cada município no ciclo escolhido (RN-IND-006, RN-IND-007), com filtros por UF e ciclo.
2. A base é a **malha municipal do IBGE**, em versão **simplificada**, em **TopoJSON**, servida
   **por UF** e guardada em cache pelo PWA, para carregar só o estado aberto e funcionar offline.
3. **Não** haverá mapa de quarteirões nem de bairros. Sortear, distribuir e registrar quarteirões
   continua sendo feito por número, como no Sistema LIRAa/LIA.
4. **Não** haverá mapa no fluxo do coordenador (cadastro, plano, sorteio, consolidado).

## Alternativas consideradas

- **Mapa de quarteirões** (desenhados no app, vindos do OpenStreetMap ou da API do Conta Ovos) —
  o mais útil para o campo, mas exige dado que os municípios não têm digitalizado e aumenta muito o
  escopo. Fora do escopo; reavaliar só com nova ADR.
- **Continuar no MongoDB Charts** — fica fora do app, sem os filtros e o padrão visual do app, e
  depende do cluster Atlas estar ativo.
- **Mapa do Brasil inteiro de uma vez** — arquivo maior que o necessário; quem consulta quase sempre
  olha um estado.

## Consequências

- O mapa é legível sem cor: cada município tem rótulo ou dica com nome, IIP e risco, e há uma
  tabela equivalente ao lado (acessibilidade, [decisões de experiência](../ux/decisoes-de-experiencia.md#acessibilidade)).
- Municípios sem envio no ciclo aparecem em cinza, com a legenda "sem envio".
- Antes de implementar: escolher a fonte da malha (arquivos do IBGE ou a API de malhas do IBGE),
  medir o tamanho por UF depois de simplificar e registrar a licença e a atribuição na tela.
- Se um dia usar OpenStreetMap como fundo, é obrigatório exibir o crédito.

## Atualização (2026-12-02)

O mapa fica no painel da organização ativa, visível a donos e gestores, com filtros por país,
região e ciclo ([ADR-0018](0018-organizacoes-multi-tenant.md)). Ainda não implementado.

## Atualização (2026-12-03): implementado

Implementado no `liraa-app` como aba **Painel** da tela de envios
([painel de risco](../specs/funcionalidades/painel-de-risco.md), F-PNL-004). Escolhas do item
"Antes de implementar":

- **Fonte da malha:** API de malhas v3 do IBGE, qualidade mínima, TopoJSON por UF, guardada no app
  em `assets/malhas/<UF>.json` (27 arquivos, 5.570 municípios, 1,4 MB no total; o maior, MG, tem
  200 KB). O PWA guarda cada arquivo quando ele é aberto pela primeira vez.
- **Desenho:** SVG feito no app, sem biblioteca de mapas (projeção equirretangular corrigida pela
  latitude média, suficiente para um estado).
- **Atribuição:** "Malha municipal: IBGE" abaixo do mapa. Dado público do IBGE.
- **Ciclo:** mês do início do período. Fora do Brasil, por enquanto, só a tabela.

## Referências

- [ADR-0008](0008-complementar-conta-ovos-e-sistema-oficial.md), [ADR-0012](0012-padrao-digital-de-governo-sem-marca-govbr.md)
- IBGE — Malhas territoriais (malha municipal).
