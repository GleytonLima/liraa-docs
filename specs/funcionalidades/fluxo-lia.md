# Funcionalidade: fluxo do LIA (sem estratos nem sorteio)

- **Status:** Implementada (2026-11-30) na calculadora 0.0.6, publicada no npm em 2026-11-30, e no
  `liraa-app`. Aprovada em 2026-11-28 (revisada com EGM).
- **Depende de:** [arquivos para a vigilância](arquivos-svs.md) (gerador do `.lia`, `salvarArquivo`,
  regra da Entrega).
- **Base:** [jornada](jornada.md) ("Fora do escopo da Fase 1: … fluxo do LIA sem estratos");
  [plano de experiência](../../ux/plano-experiencia.md) seções 5.2, 5.5 a 5.7;
  [API de envios](api-envios.md); [ADR-0004](../../adr/0004-regras-de-calculo-em-biblioteca-separada.md);
  [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0013](../../adr/0013-mapa-de-risco-por-municipio.md) (mapa colorido pelo IIP).
- **Regras de domínio:** RN-GER-001 a RN-GER-003, RN-TIPO-001, RN-TIPO-002, RN-CON-001, RN-CON-003,
  RN-IND-001 a RN-IND-006.

## Contexto

Com menos de 2.000 imóveis o município faz o **LIA** (RN-TIPO-001). No programa oficial o LIA é uma
tela só (`TFormLIA`): total de imóveis, percentual e imóveis programados, o consolidado do município,
a crítica por espécie, os índices e o arquivo `.lia`. Não há estratos, bairros nem sorteio
(RN-TIPO-002).

Hoje o app mostra no cadastro que o município faz LIA, mas manda "usar um único estrato". Com isso:

- o LIA passa pelas etapas de plano amostral e sorteio, que ele não tem;
- o estrato único calcula a amostra pela regra do LIRAa (RN-AMO-001), e não pelo percentual do LIA;
- o estrato único entra na classificação de estratos por risco, que não se aplica ao LIA.

## F-LIA-001 — Jornada do LIA

O tipo é sempre **derivado** do total de imóveis do cadastro (RN-TIPO-001), nunca guardado. No LIA a
jornada tem 4 etapas:

| Etapa | Tela | Concluída quando |
|---|---|---|
| Cadastro | `levantamentos/gerenciar/:id` | município (nome, UF e IBGE, de `estados.json`), início e fim do período e total de imóveis (1 a 1.999) preenchidos |
| Consolidado | `levantamentos/registrar/:id` | os 13 campos de dados de campo preenchidos (`CAMPOS_DADOS_CAMPO`, zero conta como preenchido) e `criticarDadosCampo` sem pendências |
| Revisão | `levantamentos/revisao/:id` | o usuário avançou pela revisão com os dados atuais ([jornada](jornada.md) F-JOR-009) |
| Entrega | `levantamentos/entrega/:id` | como em [arquivos](arquivos-svs.md) F-ARQ-004: arquivo `.lia` gerado com os dados atuais, ou envio ao servidor feito **como LIA** |

- O LIRAa continua com as 6 etapas de F-JOR-001.
- A regra de F-JOR-002 vale igual: uma etapa só fica concluída se as anteriores estiverem.
- A lógica da jornada passa a identificar as etapas pelo **nome** (`'consolidado'`, `'entrega'`),
  e não pelo número: hoje `jornada.ts` testa `numero === 4` para o texto "Continuar: consolidado do
  estrato X", e no LIA a etapa 4 é a Entrega.

**Navegação no LIA:**

- Cadastro → **"Avançar"** leva ao consolidado (hoje `gerenciar.page.ts` `save()` vai sempre para
  `plano/:id`).
- Consolidado → **"Voltar"** leva ao cadastro (hoje `registrar.page.ts` `anterior()` vai sempre para
  `sorteio/:id`).
- Consolidado → **"Próximo: revisão"** usa a mesma condição da etapa: com campo vazio, não avança;
  um aviso lista os campos que faltam ("Falta preencher: Recipientes (Aedes albopictus). Use 0
  quando não houver."), os campos ficam marcados com "Preencha. Use 0 se não houver." e o foco vai
  ao primeiro. A Revisão e a Entrega, abertas pelo indicador de etapas, dão a mesma lista no lugar
  de "Conclua o consolidado" (2026-12-01, após teste no site: o botão deixava passar e a Revisão só
  dizia "Conclua o consolidado").
- O indicador de etapas e a barra de navegação mostram só as 4 etapas.
- Abrir `plano/:id` ou `sorteio/:id` de um LIA: um guarda de rota redireciona para
  `levantamentos/gerenciar/:id` com `replaceUrl`, sem aviso. Se o levantamento não existir, vale o
  comportamento de hoje (volta à lista).
- Ao salvar, o cadastro informa o tipo novo na própria navegação: a gravação chega ao store depois
  da navegação, e o guarda leria o tipo antigo (LIA → LIRAa voltaria ao cadastro).

**Critérios de aceite:**

1. Um levantamento com 1.000 imóveis mostra 4 etapas; "Avançar" no cadastro abre o consolidado.
2. Abrir `levantamentos/plano/:id` desse levantamento abre o cadastro.
3. Com o consolidado concluído e a revisão não feita, o próximo passo é "Continuar: revisão"
   (a Revisão ganhou tela e condição próprias em F-JOR-009).
4. Com tudo preenchido menos "Recipientes — Aedes albopictus", "Próximo: revisão" fica no
   consolidado, diz qual campo falta e o marca; digitar 0 tira a marca e o botão passa a avançar.

## F-LIA-002 — Amostra no cadastro

- O resultado que já aparece **ao digitar** o total de imóveis passa a dizer o que acontece depois,
  sem a nota "use um único estrato":
  > **LIA — 33% dos imóveis**: 330 imóveis programados, distribuídos por toda a área urbana (faz um,
  > pula dois). Não há estratos nem sorteio.
- Com até 400 imóveis: "**LIA — 100% dos imóveis**: inspecionar todos os 400 imóveis."
- **Imóveis programados** são sempre calculados na hora, `calcularAmostraLIA(total)`, e nunca
  guardados. Mudar o total de 1.000 para 1.600 muda o programado de 330 para 320 em todas as telas.

**Troca de tipo.** Mudar o total pode mudar o tipo. Nada é apagado e não há confirmação, porque nada
se perde; o cadastro mostra uma nota quando há dados do outro tipo guardados:

- LIA com estratos do LIRAa (algum estrato com imóveis, bairros ou dados de campo): "Os 3 estratos
  cadastrados ficam guardados e voltam se o total for 2.000 ou mais."
- LIRAa com consolidado do LIA (algum campo preenchido): "O consolidado do LIA fica guardado e volta
  se o total for menor que 2.000."

**Pré-requisito:** hoje o cadastro relê o levantamento por `Levantamento.deserialize`, que descarta
campos (`quantidadeQuarteiroes` digitado, data e assinatura do sorteio), e grava os estratos de
volta. O cadastro passa a gravar só os campos do formulário e a manter os estratos como estão
salvos.

**Critério de aceite:** 2.500 imóveis com 2 estratos sorteados → 1.000 → 2.500: os 2 estratos
voltam com os quarteirões digitados e o sorteio válido (não desatualizado).

## F-LIA-003 — Consolidado do LIA

Mesma tela e mesmos campos do consolidado do LIRAa (Resumo do Boletim de Campo), **uma vez, para o
município**:

- Sem a lista de estratos (o acordeão do LIRAa). Título: "Consolidado do município · 330 imóveis
  programados".
- Campos (RN-CON-001): imóveis inspecionados; *Ae. aegypti* em terreno baldio (TB) e em outros
  imóveis; depósitos com *Ae. aegypti* por tipo (A1, A2, B, C, D1, D2, E); *Ae. albopictus* em TB e
  em outros; depósitos com *Ae. albopictus*. Todos obrigatórios (RN-CON-003).
- **Crítica:** `criticarDadosCampo`, sem mudança. Ela já faz a crítica por espécie (RN-CON-003); a
  combinada do LIRAa (RN-CON-002) nunca aparece quando a por espécie passa.
- **Índices ao lado, ao vivo**, só quando não houver crítica ("com Verifique!, os índices não são
  calculados", RN-CON-003), no mesmo componente do LIRAa (`ResumoIndicesComponent`) em modo LIA:
  - IIP e IB das duas espécies (RN-IND-001, RN-IND-002);
  - ITR de A1 a E (RN-IND-003);
  - perda na amostra (RN-IND-004), **vazia quando inspecionados ≥ programados**;
  - % de imóveis positivos em TB e em outros, por espécie (RN-IND-005);
  - **risco do município** (RN-IND-006) no lugar de "Estratos por risco".
- Salva ao sair e ao avançar, como o consolidado do LIRAa (não há salvamento automático).

**Critérios de aceite** (Alvarães – AM, 1.000 imóveis, 330 programados):

1. 300 inspecionados; *Ae. aegypti* 2 em TB e 4 em outros; depósitos A2 3, B 4, D2 2, os demais 0;
   *Ae. albopictus* tudo 0. Resultado: IIP 2,0; IB 3,0; ITR A2 = 33,3%, B = 44,4%, D2 = 22,2%;
   perda 9,1%; TB 0,7% e outros 1,3%; risco **Médio**.
2. Igual ao 1, mas com depósitos A2 1, B 2, D2 1 (4 no total, para 6 imóveis positivos): aparece
   "Aedes aegypti: 6 imóveis positivos, mas só 4 recipientes…" e os índices somem.
3. Igual ao 1, com *Ae. albopictus* 0 imóveis e 2 depósitos: aparece "Aedes albopictus: há 2
   recipientes, mas nenhum imóvel positivo."
4. 340 inspecionados para 330 programados: perda vazia.
5. 400 imóveis (100%): 400 programados.

## F-LIA-004 — Revisão e envio do LIA

- A revisão (tela de Revisão, F-JOR-009) mostra para o LIA: tipo e percentual, imóveis programados e
  inspecionados, IIP e IB das duas espécies, ITR e o risco do município. Não mostra estratos por
  risco. A Entrega tem o botão **"Baixar arquivo .lia"** ([arquivos](arquivos-svs.md) F-ARQ-004).
- **Envio:** mesmo contrato de hoje ([API de envios](api-envios.md)), com `tipo: "LIA"` e
  `classificacoes_estrato_iip_aegypti: []`. **Nenhum campo novo:** o risco do município é derivado
  do `iip_aegypti` (RN-IND-006) por quem precisar dele, e o mapa já se colore pelo IIP (ADR-0013).
  O backend não muda: `prepararResumo` lê IIP, IB e criadouros como hoje e, sem classificações, não
  grava `aegypti_baixo/medio/alto`.
- **Envio por tipo:** o app guarda o tipo com que enviou (`enviadoComoTipo`, ao lado de `enviadoEm`).
  A Entrega por envio só conta se esse tipo for o atual. Se o tipo mudar depois de um envio, a
  Entrega diz "Enviado como LIRAa em 28/11; envie de novo como LIA" (o registro antigo continua no
  servidor; o administrador pode excluí-lo, F-API-003).

**Critério de aceite:** enviar o levantamento do critério 1 de F-LIA-003 manda `tipo: "LIA"`,
`iip_aegypti: 2`, `ib_aegypti: 3`, classificações vazias e os criadouros A1 a E com as quantidades.

## F-LIA-005 — Levantamentos LIA feitos com um estrato

Levantamentos LIA anteriores a esta versão têm os dados de campo em `execucoes`, ligados a um
estrato. Ao abrir o consolidado de um LIA que ainda não tem consolidado próprio:

- se houver **exatamente uma** execução com dados de campo, o formulário abre **preenchido** com
  esses dados (cópia na tela; nada é gravado até o usuário salvar);
- se houver **duas ou mais**, o formulário abre vazio com a nota "Há dados de campo em 2 estratos de
  uma versão anterior. Eles ficam guardados; digite o consolidado do município.";
- os estratos e execuções antigos continuam guardados (F-LIA-002).

Um LIA antigo já enviado continua enviado até o usuário mudar algo; se reenviar, o registro novo
vai sem classificações de estratos.

**Critério de aceite:** um LIA com um estrato e dados de campo abre o consolidado preenchido; sair
sem mudar nada não grava `consolidadoLIA`.

## Dados e onde fica cada coisa

- **Levantamento (app):** `consolidadoLIA?: DadosCampo` (o tipo da calculadora, os mesmos campos do
  formulário), separado de `estratos` e `execucoes`; `enviadoComoTipo?: 'LIRAa' | 'LIA'`.
- **Leitura pelo tipo atual:** uma função única, `dadosDoTipoAtual(levantamento)`, devolve estratos e
  execuções (LIRAa) ou o consolidado do LIA, já com a regra de F-LIA-005. Jornada, telas, revisão e
  envio só leem por ela.
- **Calculadora 0.0.6** (ADR-0004):

  ```ts
  export type RiscoIIP = "Baixo" | "Médio" | "Alto";
  export const classificarRiscoIIP = (iip: number | null): RiscoIIP | null;
  // arredonda antes de comparar (RN-GER-002): < 1,0 Baixo; < 4,0 Médio; senão Alto; null → null

  export interface IndicesLIA {
      imoveisProgramados: number; iipAegypti: number; ibAegypti: number;
      iipAlbopictus: number; ibAlbopictus: number; percentualPerda: number | null;
      percentuaisPositivos: { tbAegypti: number; outrosAegypti: number; tbAlbopictus: number; outrosAlbopictus: number };
      criadourosAegypti: CriadouroLevantamento[]; risco: RiscoIIP | null;
  }
  export const calcularIndicesLIA = (dados: DadosCampo, quantidadeImoveis: number):
      { indices: IndicesLIA | null; criticas: string[] };   // indices null quando há crítica

  // em LevantamentoResumo:
  gerarLevantamentoResumoLIA(dados: DadosCampo): LevantamentoResumo;  // classificações vazias
  ```

  - Reaproveita `calcularIIP`, `calcularIB`, `calcularPercentualCriadouroLevantamento`,
    `calcularAmostraLIA` e `criticarDadosCampo`.
  - `classificarEstratosSegundoIIP` e o `ResumoIndicesComponent` passam a usar `classificarRiscoIIP`
    (hoje as faixas estão escritas nos dois lugares).
  - `RelatorioIndice.calcularPercentualPerda` passa a seguir RN-IND-004 (vazia quando
    inspecionados ≥ programados), para os dois tipos.
- **No LIA, o resumo nunca é montado a partir de `execucoes`**: o consolidado grava
  `gerarLevantamentoResumoLIA(consolidadoLIA)`.
- **Backend:** sem mudança.

## Alternativas consideradas

| Alternativa | Decisão | Motivo |
|---|---|---|
| Um estrato implícito (número reservado) reaproveitando `Execucao` | Não | A amostra do estrato segue RN-AMO-001, não RN-TIPO-002; o estrato entra na classificação por risco; e colide com os estratos guardados na troca de tipo |
| Campo novo `risco_aegypti` no envio | Não | O risco sai do IIP (RN-IND-006); seria uma segunda fonte, ausente nos envios antigos, e exigiria mudar backend, esquema e OpenAPI |
| Confirmar a troca de tipo | Não | Nada é apagado; a nota no cadastro informa sem interromper |
| Migrar gravando ao abrir | Não | Concorre com outras gravações e roda de novo se o usuário limpar o consolidado; a cópia na tela não grava nada |
| Salvamento automático no consolidado | Não, nesta entrega | O LIRAa também não tem; se vier, vem para os dois tipos |

## Riscos

- **Dados escondidos depois da troca de tipo:** a nota do cadastro diz o que ficou guardado.
- **Registro antigo no servidor após trocar de tipo:** a Entrega avisa e o administrador pode
  excluir.
- **Consolidado antigo que passava na crítica combinada e falha na por espécie:** o LIA antigo pode
  voltar a "Com pendências". É o comportamento correto (RN-CON-003); a mensagem diz o que conferir.

## Fora do escopo

- Estatística dos estratos (RN-IND-008).
- Mostrar o risco do município no painel do administrador.
- Aplicativo nativo (Capacitor).

## Plano de implementação

1. **Calculadora 0.0.6:** `classificarRiscoIIP`, `calcularIndicesLIA`, `gerarLevantamentoResumoLIA`,
   perda de RN-IND-004, com os critérios de F-LIA-003 como testes. Atualizar a
   [situação da calculadora](../dominio/situacao-calculadora.md) (RN-TIPO-002, RN-IND-004, RN-IND-005).
   Publicar com autorização do usuário e subir a dependência no app.
2. **App, dados:** `consolidadoLIA`, `enviadoComoTipo` e `dadosDoTipoAtual`; cadastro deixa de
   reescrever os estratos (pré-requisito de F-LIA-002).
3. **App, jornada:** `calcularJornada` por tipo e por nome de etapa; navegação do cadastro e do
   consolidado; guarda de rota de plano e sorteio.
4. **App, cadastro:** texto da amostra e notas de dados guardados.
5. **App, consolidado:** modo LIA da tela de registrar e do `ResumoIndicesComponent`; F-LIA-005.
6. **App, revisão e envio:** resumo do LIA, botão do `.lia`, envio como LIA.
7. Atualizar [jornada](jornada.md): F-JOR-001 a F-JOR-005 (etapas por tipo, "6 etapas" só no
   LIRAa), F-JOR-007 (envio por tipo) e a nota de fora do escopo; esta spec para "Implementada".
