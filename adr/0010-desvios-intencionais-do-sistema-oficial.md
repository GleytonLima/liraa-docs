# ADR-0010: Desvios intencionais em relação ao Sistema LIRAa/LIA oficial

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

A [ADR-0009](0009-sistema-oficial-como-oraculo-das-regras.md) adota o programa oficial como
referência das regras, e exige ADR para qualquer desvio intencional. A engenharia reversa
([evidências](../engenharia-reversa/sistema-liraa-lia-desktop.md)) encontrou comportamentos que
parecem erros do programa oficial ou que contrariam o Manual do LIRAa.

## Decisão

O LIRAa App **desvia** do programa oficial nos pontos abaixo. Todos estão marcados nas regras de
[regras-negocio.md](../specs/dominio/regras-negocio.md).

| Regra | Programa oficial | LIRAa App | Motivo |
|---|---|---|---|
| RN-SOR-001 | Quarteirão inicial `Random(k) + Random(2)` (não uniforme) | Inteiro uniforme em `[1, round(IA)]` | Sorteio sem viés |
| RN-SOR-003 | Bairro "Não levantar" não desconta o início; o bairro seguinte reaproveita o mesmo início | Desconta os quarteirões do bairro e continua a sequência | Mantém a amostragem sistemática contínua do estrato |
| RN-SOR-005 | Só alerta quando o total sorteado passa de `Qa` | Alerta acima e abaixo | Evita amostra menor que a planejada |
| RN-CON-002 | Crítica do LIRAa soma aegypti e albopictus | Mantém a crítica combinada e acrescenta alerta por espécie, como no LIA | Pega erros que a soma esconde |
| RN-IND-004 | Perda do LIA sem proteção (negativa ou divisão por zero) | Mesma regra do LIRAa | Consistência |
| RN-IND-007 | % de estratos por faixa com 2 casas (`'%1f'`) | 1 casa | Provável erro de digitação |
| RN-IND-008 | Desvio padrão a partir da variância já arredondada | Variância sem arredondar | Precisão |
| RN-NEC-002 | Um ramo divide por "dias" duas vezes | Divide uma vez | Provável erro |

O **arquivo `.lira`/`.lia` continua idêntico** ao oficial. Os desvios afetam o sorteio, os
alertas e as telas, nunca o formato entregue às regionais.

## Alternativas consideradas

- **Reproduzir tudo, inclusive os erros** — máxima compatibilidade, mas mantém amostras
  enviesadas e alertas falhos.
- **Corrigir sem registrar** — o próximo leitor acharia que o LIRAa App está errado em relação ao
  oficial.

## Consequências

- Testes de compatibilidade comparam com o programa oficial em tudo, menos nos itens acima, que
  têm testes próprios.
- Um município que refaça o sorteio no programa oficial pode obter quarteirões diferentes.
- Se o Ministério corrigir o programa, rever esta ADR.

## Referências

- [regras-negocio.md](../specs/dominio/regras-negocio.md)
- [engenharia-reversa/sistema-liraa-lia-desktop.md](../engenharia-reversa/sistema-liraa-lia-desktop.md)
