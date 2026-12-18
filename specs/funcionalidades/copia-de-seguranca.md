# Funcionalidade: cópia de segurança dos levantamentos

- **Status:** Aprovada e implementada no `liraa-app` em 2026-12-03. Em 2026-12-18 o
  bloco saiu da tela inicial: lá ele cobrava uma cópia o tempo todo, em tom de alerta, e passava
  insegurança sobre o app.
- **Base:** [jornada](jornada.md) (F-JOR-004, tela inicial); [ajuda](ajuda.md) (artigo `dados`);
  [ADR-0003](../../adr/0003-app-ionic-angular-offline-first.md) (offline-first).

## Contexto

Os levantamentos ficam só no aparelho (IndexedDB do navegador ou do app Android) até serem
entregues ou enviados. Limpar os dados do navegador, trocar de aparelho ou usar outro endereço do
app faz o trabalho sumir. A cópia de segurança é um **arquivo** que o próprio usuário baixa e guarda:
funciona sem internet e sem login, e nada sai do aparelho sem uma ação dele. Uma cópia na nuvem
(rascunho no servidor) ficou fora, por exigir backend, conflito entre aparelhos e cuidado com
dados pessoais.

## F-BKP-001 — Baixar cópia

1. A tela inicial, com algum levantamento, mostra no fim o link **"Cópia de segurança"**, ao lado do
   link da Lixeira, sem situação nem alerta. Ele abre a tela `levantamentos/copia-de-seguranca`, com
   a situação da cópia (F-BKP-002) e os botões de baixar e restaurar.
2. "Baixar cópia de segurança" baixa um arquivo `liraa-copia-AAAA-MM-DD.json` com **todos** os
   levantamentos do aparelho, sem filtro de busca.
3. Formato: JSON com `app: "liraa"`, `tipo: "copia-de-seguranca"`, `versao: 1`, `geradoEm` (ISO) e
   `levantamentos` (os objetos como estão guardados).
4. O app guarda a data da última cópia no aparelho.

## F-BKP-002 — Situação da cópia

A tela da cópia diz a situação em texto comum, **sem cor de alerta**. Informa; não cobra:

| Situação | Quando | Texto |
|---|---|---|
| Nunca | não há cópia registrada | os levantamentos ficam salvos neste aparelho; ainda não há cópia |
| Desatualizada | algum levantamento foi alterado depois da última cópia | data da cópia e que há alterações depois dela |
| Em dia | nenhum levantamento alterado depois da cópia | ✓, com a data da cópia |

## F-BKP-003 — Restaurar cópia

1. "Restaurar cópia" abre a escolha de arquivo. Também aparece no "Comece aqui" (aparelho novo).
2. Arquivo acima de **20 MB**: aviso "Arquivo grande demais", e o arquivo nem é lido. Nada muda.
3. Arquivo que não é uma cópia do LIRAa (JSON inválido, outro `app`/`tipo`, sem lista) ou em que
   nenhum levantamento passa na conferência do item 4: aviso "Arquivo não reconhecido", nada muda.
4. Cada levantamento da cópia é conferido: o `id` no formato que o app gera (UUID) e o
   `atualizadoEm`, quando existe, numa data ISO válida, no máximo 1 dia à frente do relógio do
   aparelho. Levantamento de versão antiga, sem `atualizadoEm`, entra. O que não passa fica de fora.
5. Antes de gravar, o app pergunta, dizendo quantos levantamentos são novos, quantos serão
   atualizados e quantos ficam como estão; e, se algum ficou de fora pelo item 4, quantos.
6. Regra de mescla, por `id`: levantamento que não existe no aparelho entra; o que existe é
   substituído pela versão da cópia **só se ela for mais recente** (`atualizadoEm`); senão fica o do
   aparelho. **Nada é apagado.**
7. Depois de restaurar, a lista recarrega e o bloco diz quantos entraram e quantos foram atualizados.

## F-BKP-004 — Armazenamento persistente

Ao abrir, o app pede ao navegador armazenamento persistente (`navigator.storage.persist()`), para
que ele não apague os dados sozinho quando faltar espaço. Recusa ou navegador sem suporte não mudam
nada.

## F-BKP-005 — Sugestão nos marcos

1. O app sugere a cópia em dois momentos, quando há trabalho que custa refazer:
   - **sorteio:** todos os estratos sorteados, depois que sai o aviso do sorteio;
   - **consolidado:** consolidado concluído, ao abrir a Revisão.
2. É um aviso no topo, por 15 segundos, com "Agora não" e "Baixar cópia". Não bloqueia a tela.
3. **Uma vez por marco de cada levantamento**, qualquer que seja a resposta. O aparelho guarda os
   marcos já sugeridos; se não conseguir guardar, não sugere.
4. Levantamento já entregue não recebe sugestão.
5. "Baixar cópia" faz o mesmo que a F-BKP-001 e confirma com "Cópia baixada. Guarde o arquivo fora
   deste aparelho."

## Critérios de aceite

1. Baixar a cópia e restaurá-la noutro navegador traz os mesmos levantamentos.
2. Restaurar uma cópia mais antiga não desfaz o que foi feito depois no aparelho.
3. Um `.json` qualquer não altera os levantamentos.
4. Depois de alterar um levantamento, a tela da cópia diz que há alterações depois da última.
5. Um arquivo acima de 20 MB, ou uma cópia sem nenhum levantamento válido, não altera os
   levantamentos; levantamentos fora do formato são contados na confirmação e não são gravados.
6. A tela inicial mostra só o link, sem cor de alerta, com ou sem cópia feita.
7. Concluir o sorteio sugere a cópia uma vez; refazer o sorteio não sugere de novo.
