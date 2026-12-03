# Especificações (Spec-Driven Development)

Este diretório é a fonte de verdade do **comportamento** do LIRAa App. O código dos outros
repositórios implementa o que está aqui; quando os dois divergem, a spec vale até ser alterada
por PR (ver [ADR-0002](../adr/0002-liraa-docs-como-hub-de-specs-e-adrs.md)).

## Organização

| Pasta | Conteúdo |
|---|---|
| [`dominio/`](dominio/regras-negocio.md) | Regras de negócio do LIRAa/LIA, independentes de tela ou tecnologia |
| `funcionalidades/` | Especificações de funcionalidades do app (fluxo, telas, critérios de aceite) |

O porquê das escolhas de arquitetura fica em [`../adr/`](../adr/README.md). A evidência das regras
extraídas do programa oficial fica em [`../sistema-oficial/`](../sistema-oficial/sistema-liraa-lia-desktop.md).

## Regras de negócio

Cada regra tem um ID estável no formato `RN-<ÁREA>-NNN`:

| Área | Assunto |
|---|---|
| `TIPO` | Escolha entre LIRAa e LIA |
| `AMO` | Plano amostral (tamanho da amostra, quarteirões) |
| `SOR` | Sorteio de quarteirões |
| `CON` | Consolidado e crítica dos dados de campo |
| `IND` | Índices (IIP, IB, ITR, perda) e classificação de risco |
| `ARQ` | Arquivos `.lira` / `.lia` |
| `NEC` | Planejamento de necessidades |
| `GER` | Regras gerais (arredondamento, índice sem inspecionados) |

Cada regra traz:

- **Regra** — o que deve acontecer, em linguagem do domínio;
- **Fórmula / pseudocódigo**, quando houver cálculo;
- **Exemplos** — entradas e saídas esperadas, que viram testes;
- **Fonte** — manual, nota técnica, ou programa oficial (com link para a evidência);
- **Certeza** — *confirmado* (lido no código ou norma) ou *provável* (inferido);
- **Implementação** — a situação no código (onde está e se diverge) fica em [situação da calculadora](dominio/situacao-calculadora.md).

IDs nunca são reaproveitados. Uma regra que deixa de valer é marcada como **revogada**, com o
motivo.

## Rastreabilidade

- Testes da `liraa-calculadora-typescript` citam o ID no nome do teste
  (ex.: `it("RN-TIPO-001: ...")`).
- PRs que mudam comportamento citam os IDs afetados.
- Specs de funcionalidade referenciam as regras pelos IDs, sem repetir o conteúdo.

## Fluxo para mudar uma regra

1. Abrir PR no `liraa-docs` alterando a spec (e ADR, se a mudança for de rumo).
2. Atualizar testes na calculadora citando o ID.
3. Implementar no código até os testes passarem.
