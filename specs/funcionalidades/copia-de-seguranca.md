# Funcionalidade: cópia de segurança dos levantamentos

- **Status:** Aprovada e implementada no `liraa-app` em 2026-12-03.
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

1. A tela inicial, com algum levantamento, mostra o bloco **"Cópia de segurança"** depois da lista.
2. "Baixar cópia de segurança" baixa um arquivo `liraa-copia-AAAA-MM-DD.json` com **todos** os
   levantamentos do aparelho, sem filtro de busca.
3. Formato: JSON com `app: "liraa"`, `tipo: "copia-de-seguranca"`, `versao: 1`, `geradoEm` (ISO) e
   `levantamentos` (os objetos como estão guardados).
4. O app guarda a data da última cópia no aparelho.

## F-BKP-002 — Situação da cópia

O bloco diz a situação, com cor pelo tom:

| Situação | Quando | Texto |
|---|---|---|
| Nunca | não há cópia registrada | aviso: os levantamentos estão só neste aparelho |
| Desatualizada | algum levantamento foi alterado depois da última cópia | aviso, com a data da cópia |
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

## Critérios de aceite

1. Baixar a cópia e restaurá-la noutro navegador traz os mesmos levantamentos.
2. Restaurar uma cópia mais antiga não desfaz o que foi feito depois no aparelho.
3. Um `.json` qualquer não altera os levantamentos.
4. Depois de alterar um levantamento, o bloco passa de "em dia" para "desatualizada".
5. Um arquivo acima de 20 MB, ou uma cópia sem nenhum levantamento válido, não altera os
   levantamentos; levantamentos fora do formato são contados na confirmação e não são gravados.
