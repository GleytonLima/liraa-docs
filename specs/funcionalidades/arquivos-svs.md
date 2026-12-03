# Funcionalidade: arquivos para a vigilância (.lira e .lia)

- **Status:** Implementada (2026-11-28) na calculadora 0.0.5, publicada no npm em 2026-11-30, e no
  `liraa-app`. Falta a comparação com o programa oficial (questões em aberto).
- **Base:** [decisões de experiência](../../ux/decisoes-de-experiencia.md#decisões-por-tela) (Entrega: o arquivo é "a
  entrega obrigatória", o envio ao servidor é opcional); [jornada](jornada.md) F-JOR-001, F-JOR-002
  e F-JOR-007; [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md) (regras na
  biblioteca); [ADR-0009](../../adr/0009-sistema-oficial-como-oraculo-das-regras.md) (programa
  oficial como referência); [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md)
  ("o arquivo `.lira`/`.lia` continua idêntico ao oficial");
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md) (PC e PWA como alvo principal);
  [estudo do sistema oficial](../../sistema-oficial/sistema-liraa-lia-desktop.md).
- **Regras de domínio:** RN-GER-001 a RN-GER-003, RN-IND-003, RN-IND-006, RN-IND-007,
  RN-ARQ-001 a RN-ARQ-005.
- **Depois desta:** [fluxo do LIA](fluxo-lia.md), que usa o gerador do `.lia` definido aqui.

## Contexto

O programa oficial (o "LIRAa-LIA Municípios", em Delphi) grava, ao fim do levantamento, um arquivo
de texto com os índices do município: `.lira` no LIRAa (tela "Arquivo para a SVS", `TFormSVS`) e
`.lia` no LIA (`TFormLIA`). O município entrega esse arquivo à vigilância estadual, que o repassa à
Secretaria de Vigilância em Saúde (SVS). Substituir o programa oficial depende de gerar esse arquivo
igual ao dele.

O app ainda não gera nenhum dos dois. O LIRAa já tem todo o caminho até o consolidado, então o
`.lira` pode sair antes do fluxo próprio do LIA.

**Referência real:** `liraa-backend-serverless/docs/Alvarães-AM.lira`, gravado pelo programa
oficial: 32 linhas terminadas em `0D 0A`, sem BOM, `ã` = `0xE3`, linhas 1 e 2 `1` e `30`, período
"Um periodo de 2022" na linha 27, IBGE `130002` na linha 28, linhas 31 e 32 vazias. Os valores das
linhas 5 a 26, 29 e 30 são inteiros de teste (1 a 24), sem relação entre si.

## F-ARQ-001 — Conteúdo do `.lira`

O arquivo do LIRAa tem as 32 linhas de RN-ARQ-001, calculadas a partir do **resumo do levantamento**
(o mesmo enviado ao servidor), para que arquivo e envio nunca divirjam:

| Linha | Conteúdo | Origem |
|---|---|---|
| 1 / 2 | `1` / `30` | constantes |
| 3 / 4 | nome do município (como no cadastro) / UF | cadastro |
| 5 / 6 | IIP / IB do *Ae. aegypti* do município | RN-IND-007 (razão das somas) |
| 7 / 8 | estratos de risco baixo: quantidade / % | RN-IND-006, RN-IND-007 |
| 9 / 10 | estratos de risco médio: quantidade / % | idem |
| 11 / 12 | estratos de risco alto: quantidade / % | idem |
| 13 a 26 | A1, A2, B, C, D1, D2, E: quantidade e ITR, alternados, nessa ordem | RN-IND-003, somas de todos os estratos |
| 27 | período | F-ARQ-003 |
| 28 | código IBGE de 6 dígitos | RN-ARQ-005 |
| 29 / 30 | IIP / IB do *Ae. albopictus* do município | RN-IND-007 |
| 31 / 32 | vazias | |

- **% de estratos por faixa (linhas 8, 10 e 12) com 2 casas**, como o programa oficial
  (`Format('%1f')`). O app mostra 1 casa nas telas (RN-IND-007), mas o arquivo segue o oficial
  (ADR-0010). Ex.: 1 de 3 estratos → `33,33` no arquivo e "33,3%" na tela.
- O % é sobre **todos os estratos** do levantamento, inclusive os sem IIP (RN-GER-003), como em
  `classificarEstratosSegundoIIP`.

**Critérios de aceite:**

1. Para um levantamento de Alvarães – AM (IBGE `1300029` no cadastro), as linhas 1 a 4, 28, 31 e 32
   são, byte a byte, iguais às do `Alvarães-AM.lira` real.
2. 3 estratos com IIP 0,5, 2,0 e 4,2: linhas 7 a 12 = `1`, `33,33`, `1`, `33,33`, `1`, `33,33`.
3. Depósitos do município A1 0, A2 3, B 4, C 0, D1 0, D2 2, E 0: linhas 13 a 26 =
   `0`, `0`, `3`, `33,3`, `4`, `44,4`, `0`, `0`, `0`, `0`, `2`, `22,2`, `0`, `0`.

## F-ARQ-002 — Conteúdo do `.lia`

O gerador do `.lia` fica pronto nesta entrega, mas o botão só aparece com o [fluxo do LIA](fluxo-lia.md).
Layout de RN-ARQ-004, com os índices do município no LIA:

| Linha | Conteúdo |
|---|---|
| 1 / 2 | `1` / `30` |
| 3 / 4 | município / UF |
| 5 / 6 | IIP / IB do *Ae. aegypti* |
| 7 a 20 | A1, A2, B, C, D1, D2, E: quantidade e ITR, alternados |
| 21 / 22 | período / código IBGE de 6 dígitos |
| 23 / 24 | IIP / IB do *Ae. albopictus* |
| 25 a 32 | vazias |

**Critério de aceite:** com IIP 2,0, IB 3,0, os depósitos do critério 3 de F-ARQ-001, sem
*Ae. albopictus*, de 02/11/2026 a 06/11/2026 em Alvarães – AM, o arquivo é:

```
1 · 30 · Alvarães · AM · 2 · 3 · 0 · 0 · 3 · 33,3 · 4 · 44,4 · 0 · 0 · 0 · 0 · 2 · 22,2 · 0 · 0 ·
02/11/2026 a 06/11/2026 · 130002 · 0 · 0 · (8 linhas vazias)
```

(um valor por linha; `·` separa as linhas só neste texto). Não há `.lia` oficial de referência:
este arquivo é montado à mão a partir de RN-ARQ-004 e fica marcado como *provável* até a
comparação com o programa oficial.

## F-ARQ-003 — Formato dos dois arquivos

- **Codificação Windows-1252**, sem BOM; **CRLF** depois de cada uma das 32 linhas, inclusive as
  vazias (RN-ARQ-002). A conversão usa uma tabela própria, sem dependência: U+0000 a U+007F e
  U+00A0 a U+00FF viram o mesmo byte; os 27 caracteres da faixa `0x80`–`0x9F` do Windows-1252 (ex.:
  `€` → `0x80`, `–` → `0x96`) usam a tabela fixa; qualquer outro vira `?` (`0x3F`). Os 5.569 nomes de
  `estados.json` cabem no Windows-1252 (conferir no teste).
- **Números**, todos por um único formatador (`formatarNumeroSVS`):
  - arredonda com `customRound` (RN-GER-001): 1 casa para índices e ITR, 2 casas para o % de
    estratos por faixa (F-ARQ-001), 0 casas para quantidades;
  - **vírgula** como separador decimal;
  - **sem zeros à direita**: `2,0` → `2`, `33,30` → `33,3`.

  *Provável:* o programa grava os índices como texto `%.1f` em campos Double do Access e escreve o
  arquivo a partir desses campos, o que dá a forma do `FloatToStr` (`2`, `33,3`). A vírgula vem do
  separador do Windows em português. Ver as questões em aberto.
- **Período (linha 27 do `.lira`, 21 do `.lia`):** no programa oficial é um campo de texto livre do
  cadastro. O app não tem esse campo e preenche com `dd/mm/aaaa a dd/mm/aaaa`, a partir do início e
  do fim (`formatarDataDDMMYYY`). É um valor diferente, não um formato diferente.
- **Código IBGE com 6 dígitos** (RN-ARQ-005): o app guarda 7 (com o dígito verificador); o arquivo
  usa `Math.trunc(municipioIBGE / 10)` quando houver 7 dígitos (`1300029` → `130002`).
- **Nome:** `<Município>-<UF>.lira` ou `.lia`, com o nome como no cadastro, acentos incluídos
  (RN-ARQ-003): `Alvarães-AM.lira`.

**Critérios de aceite:**

1. O arquivo tem 32 linhas e exatamente 32 sequências `0D 0A`, e não começa com `EF BB BF`.
2. "Alvarães" sai como `41 6C 76 61 72 E3 65 73`; `–` sai como `96`; `Ł` sai como `3F`.
3. `formatarNumeroSVS`: 2 → `2`; 2,0 → `2`; 33,3 → `33,3`; 100 → `100`; 0 → `0`; 33,333 com 2
   casas → `33,33`; 1,05 com 1 casa → `1,1` (desempate de RN-GER-001).

## F-ARQ-004 — Baixar o arquivo e concluir a entrega

- **Onde:** na tela de Entrega ([jornada](jornada.md) F-JOR-009; antes, o modal de envio), o
  botão **"Baixar arquivo .lira"** (no LIA, **"Baixar
  arquivo .lia"**), antes de **"Enviar ao servidor"**. Texto de ajuda: "Arquivo no formato do
  programa oficial, para entregar à vigilância estadual. Não precisa de internet."
- **Prévia:** abaixo do botão, **"Ver conteúdo do arquivo"** abre as 32 linhas numeradas (seção 5.7
  do plano de experiência). Serve também para conferir com o programa oficial.
- **Quando fica disponível:** cadastro concluído e consolidado concluído (F-JOR-002). Senão, o botão
  fica desabilitado com o motivo ao lado: "Conclua o consolidado para gerar o arquivo".
- **Como baixa** (PC e PWA, ADR-0011): um serviço único do app, `salvarArquivo(bytes, nome, tipo)`,
  usado também pelos PDFs do sorteio. Ele baixa por `Blob` e link de download; quando o navegador
  aceitar compartilhar arquivos (`navigator.canShare({ files })`, comum no celular), mostra também
  **"Compartilhar arquivo"** (WhatsApp, e-mail). O aplicativo nativo (Capacitor) fica fora do
  escopo.
- **Registro:** ao baixar, o app guarda `arquivoSVS: { geradoEm, linhas }` no levantamento.
- **Entrega concluída** (muda F-JOR-002) quando **o arquivo foi gerado com os dados atuais**
  (as `linhas` guardadas são iguais às geradas agora) **ou** o levantamento foi enviado ao servidor
  (F-JOR-007). Se os dados mudarem depois do download, a entrega mostra "Arquivo desatualizado:
  baixe de novo" e volta a "Em andamento".
- O detalhe da etapa mostra o que houve: "Arquivo gerado em 28/11 · Enviado em 28/11", ou só um
  dos dois.

**Critérios de aceite:**

1. Com o consolidado com crítica, o botão está desabilitado e mostra o motivo.
2. Baixar o arquivo conclui a Entrega sem enviar ao servidor; mudar um número do consolidado depois
   faz a Entrega voltar para "Em andamento" com o aviso de desatualizado.
3. A prévia mostra 32 linhas numeradas, iguais às do arquivo baixado.

## Onde fica cada coisa

**Calculadora 0.0.5** (ADR-0004). As funções recebem o **resumo serializado** (a saída de
`LevantamentoResumo.serialize()`, o mesmo objeto do envio), para que arquivo e envio partam dos
mesmos números:

```ts
export type ResumoSVS = ReturnType<LevantamentoResumo["serialize"]>;
export const gerarLinhasArquivoLira = (resumo: ResumoSVS): string[];   // 32 linhas, sem CRLF
export const gerarLinhasArquivoLia = (resumo: ResumoSVS): string[];    // 32 linhas, sem CRLF
export const codificarArquivoSVS = (linhas: string[]): Uint8Array;     // Windows-1252 + CRLF
export const nomeArquivoSVS = (resumo: ResumoSVS): string;              // "Alvarães-AM.lira" ou ".lia", pelo tipo
export const formatarNumeroSVS = (valor: number | null, casas: 0 | 1 | 2): string;
export const codigoIBGESeisDigitos = (codigo: number): number;
```

- O ITR é recalculado das quantidades com `calcularPercentualCriadouroLevantamento`, na ordem
  A1, A2, B, C, D1, D2, E (o resumo não garante a ordem).
- O % por faixa vem de `classificacoes_estrato_iip_aegypti[].percentual`, que o resumo já leva sem
  arredondar; o gerador arredonda com 2 casas. Por isso o resumo **continua** levando o % sem
  arredondar: a 1 casa de RN-IND-007 é aplicada só na exibição.
- Índice nulo (RN-GER-003) é gravado como `0`, como o índice municipal.
- Período: `formatarDataDDMMYYY` em início e fim.

**App:** botão, prévia e `salvarArquivo` na revisão; `arquivoSVS` no levantamento; situação da
Entrega em `calcularJornada`. O app passa a depender da calculadora 0.0.5 (hoje fixa em 0.0.4).

## Alternativas consideradas

| Alternativa | Decisão | Motivo |
|---|---|---|
| % por faixa com 1 casa no arquivo, como nas telas | Não | ADR-0010: o arquivo segue o oficial; desviar exigiria ADR nova |
| Gerar o arquivo no backend | Não | A entrega não pode depender de login nem de internet (seção 5.7) |
| Gerar a partir do levantamento salvo, e não do resumo | Não | Duas fontes de números para o arquivo e o envio |
| Criar no cadastro um campo de período em texto livre, como o oficial | Não, por ora | Mais um campo para o usuário; o intervalo de datas responde à mesma pergunta. Revisar se a SVS rejeitar |
| Entrega só pelo envio ao servidor | Não | Contradiz a seção 5.7: o município que só entrega o arquivo nunca concluiria |

## Questões em aberto

Todas se resolvem do mesmo jeito: gerar o mesmo levantamento no programa oficial (Windows em
português) e no app e comparar os bytes. Responsável: autor do TCC, antes de marcar a spec como
Implementada.

1. Vírgula decimal e ausência de zeros à direita (`2` ou `2,0`).
2. % por faixa com 2 casas (`33,33`) e a forma de 100% e 0%.
3. Se a importação da vigilância estadual aceita o período como intervalo de datas.
4. Se o `.lia` real tem o layout de RN-ARQ-004.

Se alguma resposta divergir, só `formatarNumeroSVS` ou o gerador mudam; o resto não.

## Fora do escopo

- O fluxo do LIA (jornada sem estratos, consolidado do município): [fluxo do LIA](fluxo-lia.md).
- Gerar o arquivo a partir de envios no painel do administrador.
- Ler (importar) arquivos `.lira` e `.lia`.
- Enviar o arquivo direto à SVS (não há serviço público para isso).
- Aplicativo nativo (Capacitor).

## Plano de implementação

1. **Calculadora:** `formatarNumeroSVS`, `codigoIBGESeisDigitos`, os dois geradores,
   `codificarArquivoSVS` e `nomeArquivoSVS`, com os critérios de aceite
   como testes (incluindo a comparação com `Alvarães-AM.lira`). Marcar RN-ARQ-001 a 005 em
   [situação da calculadora](../dominio/situacao-calculadora.md).
2. **Publicar a calculadora 0.0.5** no npm, com autorização explícita do usuário (o `npm version`
   faz push), e subir a dependência no app.
3. **App:** `salvarArquivo` (e os PDFs do sorteio passam a usá-lo), botão e prévia na revisão,
   `arquivoSVS` e a nova regra da Entrega em `calcularJornada`.
4. **Comparação com o programa oficial** (questões em aberto); ajustar o formatador se preciso.
5. Atualizar F-JOR-002 e F-JOR-007 em [jornada](jornada.md) e esta spec para "Implementada".
