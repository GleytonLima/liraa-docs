# Funcionalidade: importação de planilhas (estratos, bairros e consolidado)

- **Status:** Proposta em 2026-12-17. A hipótese de uso ainda não foi confirmada com municípios
  (F-IMT-000).
- **Base:** [volume](volume.md) (lista e detalhe; "importação em lote" ficou para esta spec);
  [plano e sorteio](plano-e-sorteio.md) (F-PLA-001, F-SOR-001, F-SOR-002);
  [jornada](jornada.md) (etapas 2 a 4); [fluxo do LIA](fluxo-lia.md) (F-LIA-003);
  [leitura do boletim por foto](leitura-por-foto.md) (F-FOT-006, mesma conferência);
  [idiomas](idiomas.md) (números no formato do idioma); [cópia de segurança](copia-de-seguranca.md).
- **Regras de domínio:** RN-AMO-003 e RN-AMO-008 (plano), RN-SOR-002 a RN-SOR-005 (bairros e
  sorteio), RN-CON-001 a RN-CON-003 (consolidado).

## Contexto

**Hipótese:** entre o papel e o sistema, muitos municípios passam os dados por uma planilha, para
guardar, somar e conferir, e depois digitam tudo de novo no sistema. Isso não foi confirmado com
técnicos. Há indícios:

- O manual do Ministério de 2005 fazia o LIRAa numa planilha de Excel ("Cálculo de Parâmetros
  LIRAa", "Planilha de Entrada de Dados", aba "Índices"). O programa de computador veio depois.
- A lista de estratos, bairros e quarteirões vem do reconhecimento geográfico do município, que
  costuma estar em planilha.
- A spec de [volume](volume.md) já registra que o coordenador digita "a partir de planilhas e
  boletins", e a etapa 3 já aceita **Colar lista de bairros** (F-SOR-001).

Num município grande (até 500 estratos, F-VOL-001), digitar o plano, os bairros e o consolidado de
novo é o trabalho mais longo do levantamento. Esta spec permite trazer esses dados de uma planilha
de duas formas:

1. **Colar da planilha:** copiar linhas de qualquer planilha e colar no app, indicando o que é cada
   coluna.
2. **Planilha modelo:** baixar do app uma planilha já com os estratos do levantamento, preencher e
   importar de volta.

Tudo acontece **no aparelho**: nenhum arquivo vai para o servidor, e funciona sem internet.

## F-IMT-000 — Confirmar a hipótese (antes de implementar)

1. Perguntar a técnicos do piloto, de outros municípios ou a quem comentou na loja:
   - "Vocês usam planilha entre o boletim e o sistema? Pode mandar uma, mesmo vazia?"
   - "De onde vem a lista de estratos, bairros e quarteirões?"
   - "Quanto tempo leva para digitar um ciclo no sistema?"
2. Com pelo menos três planilhas reais (sem dados pessoais), conferir se as colunas de F-IMT-001
   cobrem o que elas têm e ajustar os nomes e sinônimos de F-IMT-002.
3. Se ninguém usar planilha, esta spec é arquivada; o colar de bairros da etapa 3 continua.

## F-IMT-001 — O que se importa

Três tabelas, uma por etapa. Os nomes das colunas aparecem no idioma do app.

| Tabela | Etapa | Colunas | Chave |
|---|---|---|---|
| **Estratos** | 2 (plano) | estrato, imóveis, quarteirões | número do estrato |
| **Bairros** | 3 (bairros e sorteio) | estrato, ordem, bairro, quarteirões | estrato + ordem |
| **Consolidado** | 4 | estrato, imóveis inspecionados; *Ae. aegypti* em TB e em outros; recipientes com *Ae. aegypti* A1, A2, B, C, D1, D2, E; *Ae. albopictus* em TB e em outros; recipientes com *Ae. albopictus* | número do estrato |

- **LIA:** só o consolidado, com uma linha e sem a coluna de estrato (F-LIA-003). As etapas 2 e 3
  não existem no LIA.
- Bairros: a ordem decide o sorteio contínuo (RN-SOR-003). Sem a coluna de ordem, vale a ordem das
  linhas na planilha.
- Não se importam: sorteio (é sempre feito no app, F-SOR-002), revisão, entrega nem dados de outro
  levantamento.

## F-IMT-002 — Colar da planilha

1. Nas etapas 2, 3 e 4, o cabeçalho da etapa ganha **Importar** (menu com **Colar da planilha**,
   **Baixar planilha modelo** e **Importar planilha modelo**). A etapa 3 mantém o "Colar lista de
   bairros" de hoje dentro do detalhe do estrato; o colar daqui traz bairros de **vários estratos**
   de uma vez.
2. **Colar da planilha** abre um modal com uma área de texto. O técnico copia as linhas na planilha
   (Excel, LibreOffice, Google Planilhas) e cola. Separadores aceitos: tabulação (o que a planilha
   copia), ponto e vírgula e vírgula fora de número.
3. O app mostra uma prévia com as 5 primeiras linhas e, em cima de cada coluna, um **campo de
   seleção** com o que ela é (as colunas da tabela da etapa ou "Ignorar"):
   - se a primeira linha tiver nomes reconhecidos (por exemplo "Estrato", "Imóveis", "Quart.",
     "Insp.", "A1"…), ela vira cabeçalho e as colunas já vêm escolhidas;
   - sem cabeçalho reconhecido, as colunas vêm na ordem da F-IMT-001, e o técnico ajusta;
   - a escolha fica guardada no aparelho para a próxima vez que colar na mesma etapa.
4. Números no formato do idioma do app (F-IDI): "1.234" e "1234" valem mil duzentos e trinta e
   quatro em português. Número com parte decimal é erro (todas as colunas são contagens).
5. Até **20.000 linhas** por colagem. **Continuar** leva à conferência (F-IMT-005).

## F-IMT-003 — Planilha modelo

1. **Baixar planilha modelo** gera no aparelho um `.xlsx` chamado
   `liraa-<municipio>-<periodo>.xlsx` (sem acentos nem espaços), com:
   - aba **Sobre**: município, tipo, período, data da geração e a versão do modelo, com a instrução
     "Preencha as abas e importe no LIRAa. Não mude os nomes das colunas.";
   - uma aba por tabela da F-IMT-001 que exista no tipo do levantamento, **já com os dados atuais**
     do levantamento (estratos cadastrados, bairros e consolidado), e linhas vazias para completar;
   - cabeçalho fixo e congelado; validação de dados nas células de número (inteiro ≥ 0).
2. A planilha baixada serve também para **guardar e trabalhar** os dados fora do app. Ela não
   substitui a [cópia de segurança](copia-de-seguranca.md): não leva sorteio, revisão nem histórico.
3. **Importar planilha modelo** aceita `.xlsx` e `.csv` de até 5 MB:
   - `.xlsx` com as abas do modelo: lê cada aba pelo nome e as colunas pelo cabeçalho, em qualquer
     ordem;
   - `.xlsx` de outro levantamento (aba Sobre com outro município ou período): avisa "Esta planilha
     é de {município} – {período}" e deixa continuar;
   - `.xlsx` sem as abas do modelo, ou `.csv`: abre o fluxo do colar (F-IMT-002) com o conteúdo da
     primeira aba, para o técnico dizer o que é cada coluna;
   - fórmulas valem pelo resultado já calculado na planilha.
4. A leitura do arquivo usa uma biblioteca no aparelho (escolha na implementação), carregada só ao
   abrir a importação, para não pesar no app.

## F-IMT-004 — Validação

Antes de mostrar a conferência, cada linha é conferida. Erros impedem a linha; alertas não.

1. **Erros:** número vazio onde é obrigatório (estratos: imóveis e quarteirões; bairros: nome e
   quarteirões), número negativo ou com decimal, texto em coluna de número, estrato que não existe
   no levantamento (bairros e consolidado), mesma chave repetida na planilha.
2. **Consolidado:** célula vazia vale 0, com o alerta "Células vazias contadas como 0" mostrando
   quantas.
3. **Alertas**, os mesmos da digitação:
   - estratos: composição recomendada (RN-AMO-008);
   - bairros: soma dos quarteirões dos bairros diferente dos quarteirões do estrato (RN-SOR-005);
   - consolidado: crítica do LIRAa e do LIA (RN-CON-002, RN-CON-003); inspecionados acima dos
     programados.
4. Cada erro diz a linha da planilha e o motivo: "Linha 14: imóveis está vazio".

## F-IMT-005 — Conferir e aplicar

Mesmo padrão da conferência da leitura por foto (F-FOT-006).

1. A tela mostra o resumo por estrato: **novo**, **muda** ("Estrato 3: imóveis 9.800 → 10.120") ou
   **igual**, e a lista de erros e alertas.
2. Com erros, **Aplicar** fica desabilitado, a menos que o técnico marque **Ignorar as {n} linhas
   com erro**.
3. **Estratos novos** (etapa 2) são criados com o número da planilha. Um estrato que existe no app
   e não está na planilha **não é removido**.
4. **Bairros** de um estrato importado **substituem** a lista inteira de bairros daquele estrato
   (a ordem importa no sorteio, então misturar listas não faz sentido).
5. **Estratos já sorteados:** se a importação mudar imóveis, quarteirões ou bairros de um estrato
   sorteado, a conferência lista esses estratos à parte, com a opção **Não alterar estratos já
   sorteados** marcada. Desmarcada, eles mudam e o sorteio fica **desatualizado** (F-SOR-002).
6. **Valores já digitados no consolidado:** como em F-FOT-006, aplicar pergunta **Substituir pelos
   valores da planilha** ou **Manter os digitados** (alerta com a negação primeiro).
7. Os campos que vieram da planilha mostram a etiqueta **"Da planilha"** até serem editados à mão.
8. Depois de aplicar, o aviso "Importação aplicada: {n} estratos" traz **Desfazer**, que volta o
   levantamento ao estado de antes, enquanto o técnico não sair da etapa.

## F-IMT-006 — Privacidade e desempenho

1. O arquivo e o texto colado são lidos só no aparelho e não são guardados: depois de aplicar ou
   cancelar, só ficam os valores no levantamento.
2. Nenhuma chamada ao servidor; funciona sem internet.
3. Com 500 estratos e 10.000 bairros, a conferência aparece em até 2 segundos num PC comum, e a
   tela não trava durante a leitura.

## Critérios de aceite

1. Copiar 44 linhas de estratos do Excel (estrato, imóveis, quarteirões) e colar na etapa 2 cria os
   44 estratos com os valores certos, e os totais do município batem com os da planilha.
2. Uma planilha com "1.234" em imóveis importa 1234 em português; "12,5" em quarteirões é recusado
   com a linha e o motivo.
3. Baixar a planilha modelo de um levantamento, preencher o consolidado de 3 estratos e importar
   mostra "muda" nesses 3 e "igual" nos demais.
4. Importar bairros para um estrato sorteado, com **Não alterar estratos já sorteados** marcado, não
   muda o estrato nem deixa o sorteio desatualizado.
5. **Desfazer** logo depois de aplicar volta todos os valores e estratos ao que eram.
6. Com o aparelho sem internet, tudo funciona.

## Fora desta versão

- **Ler qualquer planilha automaticamente**, com um modelo de IA propondo o que é cada coluna. Fica
  para depois de F-IMT-000, com planilhas reais; o colar com escolha de colunas cobre esse caso à mão.
- Importar o boletim linha a linha (é a leitura por foto, [F-FOT](leitura-por-foto.md)).
- Importar arquivos `.lira` e `.lia` do sistema oficial ([arquivos da SVS](arquivos-svs.md)).
- Importar levantamentos inteiros ou vários levantamentos de uma vez.
