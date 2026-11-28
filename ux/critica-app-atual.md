# Crítica de design: LIRAa App atual (2026-11-28)

Avaliação heurística do `liraa-app` (versão de abril de 2025) num celular de 375 × 812, percorrendo o
fluxo completo com um levantamento de teste: Alvarães/AM, 1 estrato de 9.000 imóveis e 1 bairro com
200 quarteirões. Base para o [plano de experiência](plano-experiencia.md).

## Impressão geral

O app cobre o fluxo inteiro do LIRAa, o que o Sistema LIRAa/LIA oficial não faz no celular, e os
cálculos aparecem sem esforço. Mas a interface é uma sequência de formulários e modais densos, sem
noção de etapa, com rótulos cortados e campos que não guiam o preenchimento. O maior ganho está em
transformar o levantamento numa **jornada guiada**, com uma tela inteira por etapa e validação no
momento do preenchimento.

## Situação

Fase 0 (2026-11-28): **U1, U2, U3 e U10 corrigidos** no `liraa-app` e na calculadora 0.0.4, junto
com a grafia de *Aedes aegypti*/*albopictus*.

Fase 1 (2026-11-28): **U4, U6, U13 e U14 resolvidos** pela jornada
([spec](../specs/funcionalidades/jornada.md)), com tema do Padrão Digital, idioma pt-BR no HTML e
manifest PWA sem duplicação. U13 em parte: o tipo LIRAa/LIA aparece, mas o LIA ainda usa estratos.
Fase 2 (2026-11-28): **U5, U7, U8, U9 e U12 resolvidos** pelas telas de plano amostral e de
bairros e sorteio ([spec](../specs/funcionalidades/plano-e-sorteio.md)), com a calculadora 0.0.4
publicada. Seguem abertos U11, U15 e U16.
Fase 3 (2026-11-28): **U16 resolvido nas etapas 2 e 3** ([spec de volume](../specs/funcionalidades/volume.md));
falta aplicar ao consolidado e à revisão.

## Usabilidade

| # | Achado | Severidade | Recomendação |
|---|---|---|---|
| U1 | O IIP e o IB mostram **"Infinity"**, e o estrato é classificado como **ALTO** quando os inspecionados ficam em 0. | 🔴 Crítico | Bloquear o cálculo sem inspecionados e mostrar "—" (RN-GER-003). |
| U2 | O campo **Ano** não oferece o ano atual: as opções 2024 e 2025 estão fixas no HTML (`gerenciar.page.html:25`), e o padrão (2026) não aparece. | 🔴 Crítico | Gerar a lista a partir do ano atual, como já faz a tela admin. |
| U3 | Os campos numéricos do registro vêm preenchidos com **0**. É preciso apagar antes de digitar, e é impossível distinguir "zero" de "não preenchido". | 🔴 Crítico | Campos vazios, teclado numérico e obrigatoriedade explícita. |
| U4 | Não há noção de etapa nem de progresso. O card do levantamento não diz se o sorteio foi feito, quantos estratos foram registrados ou se já foi enviado. | 🔴 Crítico | Stepper da jornada e status no card (ver plano). |
| U5 | O estrato é editado num **modal flutuante estreito** (cerca de 60% da largura), com título cortado ("Estrat…") e busca cortada ("Buscar Bairr"). | 🟡 Moderado | Tela cheia para estrato e bairros. |
| U6 | A seleção de município é uma lista de rolagem **sem busca**: Minas Gerais tem 853 municípios. | 🟡 Moderado | Autocomplete por nome ou código IBGE. |
| U7 | O estrato não pede o **número de quarteirões** (o `Q` digitado do programa oficial, RN-AMO-003). Ele é inferido da soma dos bairros. | 🟡 Moderado | Campo explícito e conferência com a soma (RN-SOR-005). |
| U8 | Abrir a tela de sorteio **refaz e salva o sorteio** sem pedir confirmação ("Levantamento atualizado com sucesso"). | 🟡 Moderado | O sorteio só acontece por ação explícita; depois de feito, fica travado, e refazer pede confirmação. |
| U9 | Quarteirões sorteados aparecem como texto corrido ("2, 6, 10, 14, …"), difícil de usar em campo. | 🟡 Moderado | Chips numerados por bairro, com compartilhamento por WhatsApp e PDF. |
| U10 | Não há crítica dos dados (RN-CON-002/003): é possível registrar mais imóveis positivos que recipientes. | 🟡 Moderado | Validação inline com mensagem do que conferir. |
| U11 | Os índices só aparecem num modal acionado por um ícone de gráfico sem rótulo. | 🟡 Moderado | Barra fixa com IIP, IB e risco atualizados enquanto se digita. |
| U12 | Salvar um estrato abre a confirmação "Confirma alterações do Estrato?". | 🟢 Menor | Salvar direto e permitir desfazer. |
| U13 | O app não indica o tipo do levantamento (LIRAa ou LIA), e o LIA segue o fluxo de estratos e sorteio que não se aplica a ele (RN-TIPO-002). | 🟡 Moderado | Mostrar o tipo assim que o total de imóveis é digitado e adaptar o fluxo. |
| U14 | A tela inicial vazia não explica nada: só "Buscar Levantamento" e um botão no canto. | 🟢 Menor | Estado vazio com explicação e botão principal. |
| U15 | Os dados ficam só no aparelho e não há aviso, backup nem indicação de sincronização. | 🟡 Moderado | Indicador "salvo neste aparelho", exportar e importar backup. |
| U16 | As telas não escalam com **muitos registros**. Com 44 estratos (achado de 2026-11-28, no PC a 1366 × 850), o plano amostral vira uma página de cerca de 3.200 px: a lista de estratos ocupa 2.700 px, o detalhe do estrato fica parado no topo enquanto o item escolhido está lá embaixo, e o botão "Adicionar estrato", os totais e a barra do Wizard só aparecem depois de rolar tudo. Na tela de bairros e sorteio, as 44 abas de estrato somam 5.268 px numa faixa de 868 px. Uma capital tem 100 a 500 estratos (de 8.100 a 12.000 imóveis cada, RN-AMO-008). | 🟡 Moderado | Projetar todas as listas para o volume real (ver [plano, seção 3.1](plano-experiencia.md#31-volume-real-de-dados)). |

## Hierarquia visual

- **O que chama atenção primeiro:** a barra superior com "CANCELAR / SALVAR" em caixa alta e o
  título truncado ("Levanta…", "Le…", "Levantamento -…"). O conteúdo principal compete com ações
  secundárias.
- **Fluxo de leitura:** em zigue-zague. Os campos ficam em grade de 2 ou 4 colunas com alturas
  diferentes, e as seções ("Município", "Estratos", "Recipientes") são separadas só por faixas
  escuras.
- **Ênfase:** o "Identificador" UUID aparece no topo do sorteio e do registro, em destaque, sem
  utilidade para o usuário. Os números que importam (IIP, IB, risco) ficam escondidos num modal.
- **Espaço:** há telas com metade vazia (lista e formulário inicial) e, ao mesmo tempo, tabelas de 7
  colunas espremidas no resumo.

## Consistência

| Elemento | Problema | Recomendação |
|---|---|---|
| Idioma | Botões do sistema em inglês ("CANCEL", "OK") misturados com português | Configurar o Ionic em pt-BR |
| Rótulos | Alguns campos só têm placeholder, que some ao digitar; outros têm rótulo flutuante | Rótulo sempre visível acima do campo |
| Ações | Editar estrato e excluir usam ícones sem texto; "Sorteio" e "Registrar" usam texto | Texto + ícone em ações primárias |
| Datas | Lista mostra "03/11 a 14/11"; resumo mostra "2025-11-03 a 2025-11-14" | Formato brasileiro em todo lugar |
| Grafia | "Aedes Aegipyti" (`detalhes.modal.html:26`, `enviar.modal.html:33`) | *Aedes aegypti*, em itálico, nome científico |
| Confirmações | Salvar estrato pede confirmação; regerar o sorteio, que é destrutivo, não pede | Confirmar só o que é destrutivo |

## Acessibilidade

- **Contraste:** o tema escuro tem texto cinza (#8a8a8a aproximado) sobre #1e1e1e nos placeholders,
  abaixo de 4,5:1. Em campo, sob sol, o tema escuro é pior que o claro.
- **Áreas de toque** (estimadas pelas capturas de tela, não medidas no código): os botões de
  editar e excluir estrato têm cerca de 36 × 28 px, abaixo dos
  44–48 px recomendados. Os campos A1 a E têm cerca de 70 px de largura com fonte de 12 px no rótulo.
- **Leitura:** rótulos de 11–12 px ("Quantidade Quarteirões", "TB (Terreno Baldio) positivos").
- **Leitores de tela:** a árvore de acessibilidade expõe só o campo de busca. Os campos dentro dos
  componentes Ionic e os botões de ícone não têm nome acessível.

## O que funciona

- O fluxo completo do LIRAa existe e funciona offline, sem exigir login para trabalhar.
- O município preenche o código IBGE automaticamente.
- O sorteio e o PDF são gerados no aparelho, sem depender de conexão.
- O registro segue a mesma ordem do boletim do LIRAa (imóveis, depósitos A1 a E, *albopictus*), o
  que facilita a transcrição.

## Prioridades

1. **Corrigir os erros que geram dado errado** (U1, U2, U3, U10): ninguém deve conseguir enviar um
   IIP "Infinity" ou classificar um estrato como alto risco por campo vazio.
2. **Transformar o levantamento numa jornada com etapas e status** (U4, U13): resolve a maior parte
   da desorientação.
3. **Tela cheia, rótulos visíveis e teclado numérico** (U5, U6, U7, U11): resolve o "apertado" e o
   "espaço mal aproveitado".
