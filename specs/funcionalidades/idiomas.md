# Funcionalidade: idiomas (português, espanhol e inglês)

- **Status:** Implementada (2026-12-01) no `liraa-app` e na calculadora 0.0.7, publicada no npm em
  2026-12-01. Glossário (F-IDI-004) pendente de revisão.
- **Base:** [ADR-0015](../../adr/0015-idiomas-com-troca-em-tempo-de-execucao.md);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline);
  [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (mensagens na calculadora).

## F-IDI-001 — Escolha do idioma

O app fala **português (pt-BR)**, **espanhol (es)** e **inglês (en)**.

1. Na primeira abertura, o app usa o idioma do navegador: começa com `es` → espanhol; começa com
   `en` → inglês; qualquer outro → português.
2. O menu lateral tem o seletor **Idioma**, com cada opção escrita no próprio idioma
   ("Português", "Español", "English"). A troca vale na hora, sem recarregar e sem internet, e
   fica salva no aparelho.
3. O atributo `lang` da página acompanha o idioma (`pt-BR`, `es`, `en`), para leitores de tela.

**Critérios de aceite**

1. Com o navegador em espanhol e nada salvo, a lista abre com "Levantamientos".
2. Trocar para English no menu muda a tela aberta na hora; ao recarregar, continua em inglês.
3. Sem internet, a troca de idioma funciona.

## F-IDI-002 — O que é traduzido

| Parte | Traduz? | Onde fica a tradução |
|---|---|---|
| Telas, botões, avisos, alertas, modais | Sim | `liraa-app/src/app/i18n/textos/<área>.ts` |
| Críticas e alertas da calculadora | Sim | `liraa-calculadora-typescript` (parâmetro `idioma`) |
| PDF de índices | Sim | `liraa-calculadora-typescript` (`gerarRelatorioExecucao`) |
| Impressos do sorteio | Sim | `liraa-app` (`impressos-sorteio.ts`, [F-IMP-004](impressos-do-sorteio.md)) |
| Conteúdo dos arquivos `.lira` / `.lia` | **Não** | Formato do programa oficial ([arquivos-svs](arquivos-svs.md)) |
| Nomes de municípios, UF, bairros digitados | Não | Dados |
| Envio ao servidor (`LevantamentoResumo`) | Não | Campos e valores do contrato da API |

**Critérios de aceite**

1. Em inglês, o consolidado de um LIA sem inspecionados mostra "Enter the number of
   properties inspected." (crítica vinda da calculadora).
2. Em qualquer idioma, o `.lia` baixado é idêntico, byte a byte, ao gerado em português.
3. Os três arquivos de tradução têm as mesmas chaves (teste automatizado).

## F-IDI-003 — Números e datas

Números e datas seguem o idioma ativo: `pt-BR` e `es` usam vírgula decimal (`2,0`); `en` usa ponto
(`2.0`). Datas: `02/11/2026` em `pt-BR` e `es`, `11/02/2026` em `en`. O que é gravado (ISO
`2026-11-02`, números) não muda.

## F-IDI-004 — Glossário

Termos técnicos pela terminologia usual da OPAS/OMS. **Certeza: provável** — revisar com quem
trabalha com vigilância entomológica em países de língua espanhola e inglesa antes de divulgar.

| Português | Español | English |
|---|---|---|
| LIRAa (Levantamento Rápido de Índices para *Aedes aegypti*) | LIRAa (Levantamiento Rápido de Índices para *Aedes aegypti*) | LIRAa (Rapid Survey of *Aedes aegypti* Indices) |
| LIA (Levantamento de Índice Amostral) | LIA (Levantamiento de Índices por Muestreo) | LIA (Sample Index Survey) |
| Levantamento | Levantamiento | Survey |
| IIP — Índice de Infestação Predial | IV — Índice de Vivienda | HI — House Index |
| IB — Índice de Breteau | IB — Índice de Breteau | BI — Breteau Index |
| ITR — Índice por Tipo de Recipiente | ITR — Índice por Tipo de Recipiente | CTI — Container Type Index |
| Cadastro (etapa) | Registro | Registration |
| Estrato | Estrato | Stratum (pl. strata) |
| Bairro | Barrio | Neighborhood |
| Quarteirão | Manzana | Block |
| Imóvel | Inmueble | Property |
| Imóveis inspecionados | Inmuebles inspeccionados | Properties inspected |
| Terreno baldio | Terreno baldío | Vacant lot |
| Recipiente | Recipiente | Container |
| Pontos estratégicos | Puntos estratégicos | Strategic points |
| Plano amostral | Plan de muestreo | Sampling plan |
| Sorteio | Sorteo | Random draw |
| Consolidado | Consolidado | Summary |
| Perda (na amostra) | Pérdida (en la muestra) | Loss (in the sample) |
| Risco Baixo / Médio / Alto | Riesgo Bajo / Medio / Alto | Low / Medium / High risk |
| Revisão | Revisión | Review |
| Entrega | Entrega | Delivery |
| Vigilância estadual | Vigilancia estatal | State surveillance |

As siglas mudam com o idioma (IIP → IV → HI), mas o valor é o mesmo cálculo (RN-IND-001).
