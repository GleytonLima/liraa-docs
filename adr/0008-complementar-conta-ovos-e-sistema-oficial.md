# ADR-0008: Posicionar o LIRAa App como complemento do Conta Ovos e do Sistema LIRAa/LIA

- **Status:** Proposta
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

Pesquisa feita em novembro de 2026:

- O Ministério da Saúde **não** lançou versão web ou app do Sistema LIRAa/LIA. A versão
  distribuída pelas secretarias estaduais é o programa desktop de 2017/2020, que gera os arquivos
  `.lira` e `.lia` enviados às regionais.
- As *Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas* (MS, abril de 2025)
  priorizam o monitoramento por **ovitrampas** e mantêm o LIRAa/LIA obrigatório **pelo menos uma
  vez ao ano**, no período pré-epidêmico. Municípios e estados fazem de 1 a 4 ciclos.
- As ovitrampas já têm ferramenta oficial, o **Conta Ovos** (Fiocruz, CEFET-RJ, FGV, com
  supervisão do MS). Ele cobre ovitrampas, visitas a quarteirões com depósitos A1 a E, EDLs,
  mapas e tem API REST, mas **não** faz plano amostral, sorteio, estratos nem IIP/IB/ITR.

## Decisão (proposta)

O LIRAa App se concentra no que nenhuma ferramenta oficial moderna faz — o levantamento por
amostragem do LIRAa e do LIA — e se integra às ferramentas existentes em vez de competir:

1. reproduzir fielmente as regras do Sistema LIRAa/LIA (ver [ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md));
2. exportar os arquivos `.lira` e `.lia` no formato oficial, para que o município continue
   entregando o que a regional espera;
3. avaliar o envio das visitas de quarteirão do LIRAa para o Conta Ovos via API.

## Alternativas consideradas

- **Construir também o monitoramento por ovitrampas** — duplicaria uma ferramenta oficial já
  adotada por mais de 1,6 mil municípios.
- **Substituir o envio oficial** pelo backend próprio — exigiria adesão do Ministério e das
  secretarias estaduais.

## Consequências

- O formato `.lira`/`.lia` vira requisito de primeira classe.
- O backend próprio passa a ser opcional (dashboards e histórico), não o canal oficial.
- Risco: a Fiocruz pode incluir um módulo de LIRAa no Conta Ovos; reavaliar periodicamente.

## Atualização (2026-12-02)

Os itens 1 e 2 estão implementados: regras do sistema oficial em `liraa-calculadora-typescript`
([ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md)) e arquivos `.lira`/`.lia` na etapa de
Entrega. O item 3 (envio ao Conta Ovos) continua em avaliação, por isso o status segue Proposta.

## Referências

- Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas — Vigilância entomológica
  e controle vetorial (MS, 2025).
- Nota Técnica nº 3/2025-CGARB/DEDT/SVSA/MS (ovitrampas).
- Manual do Conta Ovos — https://contaovos.com
