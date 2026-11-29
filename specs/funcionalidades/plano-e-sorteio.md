# Funcionalidade: plano amostral e sorteio (Fase 2)

- **Status:** Implementada (calculadora 0.0.4 publicada no npm; `liraa-app` em 2026-11-28)
- **Base:** [plano de experiência](../../ux/plano-experiencia.md) seções 5.3 e 5.4;
  [jornada](jornada.md) etapas 2 e 3; [ADR-0010](../../adr/0010-desvios-intencionais-do-sistema-oficial.md);
  [ADR-0011](../../adr/0011-pc-como-alvo-principal-pwa.md).
- **Regras de domínio:** RN-AMO-001 a RN-AMO-008, RN-SOR-001 a RN-SOR-005.

## F-PLA-001 — Tela do plano amostral (etapa 2)

- Tela própria (`levantamentos/plano/:id`), sem modal. Lista de estratos e estrato escolhido
  como definidos em [volume](volume.md) F-VOL-002 a F-VOL-005: lado a lado no PC, com rolagens
  separadas; seletor com lista em tela cheia abaixo de 900 px.
- Cada estrato pede só **imóveis** e **quarteirões** (RN-AMO-003: o número de quarteirões é
  digitado, não a soma dos bairros).
- Ao digitar, aparecem calculados: imóveis programados, imóveis por quarteirão, fração inspecionada
  no quarteirão (50% ou 20%), quarteirões da amostra, % de quarteirões e intervalo
  (RN-AMO-001 a 006).
- Alerta não bloqueante de composição (RN-AMO-008).
- Totais do município na linha do título ([volume](volume.md) F-VOL-003): estratos, imóveis nos
  estratos, imóveis programados e quarteirões da amostra.
- Adicionar e remover estrato; remover pede confirmação se o estrato já tiver bairros ou sorteio.

## F-SOR-001 — Tela de bairros e sorteio (etapa 3)

- Mesma lista e detalhe da etapa 2 ([volume](volume.md) F-VOL-003), com busca também pelo nome
  do bairro e totais de estratos e quarteirões sorteados. Para o estrato escolhido, o resumo do plano (F-PLA-001) e a tabela de bairros
  **editável em linha**: nome e quarteirões, na ordem do sorteio.
- Reordenar bairros (subir e descer), porque a ordem muda o sorteio contínuo (RN-SOR-003).
- **Colar lista de bairros**: uma linha por bairro, `nome;quarteirões` ou `nome<TAB>quarteirões`
  (planilha).
- Conferência ao vivo (RN-SOR-005): soma dos bairros contra o total do estrato; depois do sorteio,
  sorteados contra a amostra.

## F-SOR-002 — Sorteio explícito e travado

- O sorteio só acontece quando o usuário clica em **"Sortear quarteirões"** (corrige a crítica U8:
  abrir a tela não sorteia nem salva nada).
- Depois do sorteio o resultado fica **travado** e mostra a data e hora e o quarteirão inicial.
- **"Refazer sorteio"** pede confirmação: refazer troca todos os quarteirões do estrato.
- Se o usuário mudar imóveis, quarteirões ou bairros de um estrato já sorteado, o sorteio fica
  marcado como **desatualizado** e a etapa 3 volta para "Em andamento" até refazer.

## F-SOR-003 — Resultado do sorteio

- Quarteirões sorteados em **números grandes** por bairro; bairro sem sorteio mostra
  **"Não levantar"** (RN-SOR-004).
- **Compartilhar** a lista em texto (por bairro), usando o compartilhamento do sistema quando houver
  e, se não houver, copiando para a área de transferência.
- **Baixar relação** e **Baixar folha de campo**, para o estrato atual ou todos os sorteados
  ([impressos do sorteio](impressos-do-sorteio.md) F-IMP-001 a F-IMP-004).

## Fora do escopo da Fase 2

Arrastar e soltar para reordenar (fica subir/descer), mapa de quarteirões (ADR-0013), consolidado.
