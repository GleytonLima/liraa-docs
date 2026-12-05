# Funcionalidade: conta e exclusão de dados

- **Status:** Implementada em 2026-12-02 (F-CONTA-001 a 003).
- **Base:** [ADR-0007](../../adr/0007-autenticacao-com-cognito.md) (Cognito); [API de envios](api-envios.md);
  [organizações](organizacoes.md) ([ADR-0018](../../adr/0018-organizacoes-multi-tenant.md));
  [ajuda](ajuda.md). Exigência da Google Play para apps que permitem criar conta: exclusão dentro do
  app e um link na web para pedir a exclusão.

## Contexto

O app funciona sem conta. A conta (Cognito, só com Google; [ADR-0007](../../adr/0007-autenticacao-com-cognito.md)) só serve para enviar
levantamentos ao servidor e para participar de organizações. Dados pessoais: nome, e-mail e o
identificador do Cognito (`sub`), gravados no login e em cada envio (`dados_recebimento.usuario`).
Os registros (logs) do servidor não guardam nenhum desses dados ([registro de erros](registro-de-erros.md),
F-LOG-001).

## F-CONTA-001 — Excluir conta

1. No menu da conta (rodapé do menu lateral), abaixo de "Sair", a ação **Excluir conta** (vermelha).
2. Confirmação com o que acontece: a conta (e-mail) é excluída; os envios continuam no painel, sem
   nome e e-mail; os levantamentos do aparelho não mudam; não dá para desfazer. Botões "Cancelar" e
   "Excluir conta".
3. Confirmada, o app chama `DELETE /conta` (autenticado). O servidor:
   1. recusa com **409** e a lista `organizacoes` (`[{id, nome}]`) se a pessoa é a **única dona** de
      alguma organização (F-ORG-006): o app mostra os nomes e pede para tornar outra pessoa dona ou
      excluir a organização antes;
   2. tira a pessoa de todas as organizações, revoga os convites que ela criou (F-ORG-003) e tira o
      nome dela dos avisos agendados que criou (os avisos continuam valendo);
   3. **anonimiza** os envios da pessoa: troca `dados_recebimento.usuario` por
      `{ anonimizado: true, anonimizadoEm }` e mantém os índices (dado de saúde pública do município);
   4. apaga as inscrições de avisos dos aparelhos da pessoa ([notificações](notificacoes.md),
      F-NOT-005);
   5. **apaga** o usuário do Cognito (`AdminDeleteUser`, com o `cognito:username` do token).
   O id vem do token, nunca do pedido: cada pessoa só exclui a própria conta. Nessa ordem, uma falha
   no meio pode ser repetida sem deixar dado pessoal para trás.
4. Com sucesso, o app limpa a sessão neste aparelho e avisa "Conta excluída". Com erro, avisa e a
   conta continua.

**Critérios de aceite**

1. Um agente exclui a própria conta; depois, os envios dele aparecem no
   painel sem nome e e-mail, e o login com a mesma conta Google cria um usuário novo.
2. Cancelar a confirmação não chama o servidor.
3. A única dona de uma organização recebe a lista das organizações e a conta continua; depois de
   tornar outra pessoa dona (ou excluir a organização), a exclusão funciona.

## F-CONTA-002 — Página de exclusão na web

`https://liraa.maolabs.com.br/ajuda/excluir-conta` (artigo da Ajuda, pt/es/en) explica o caminho
dentro do app, o que é apagado e o que continua. Quem não consegue entrar pede por e-mail a
**gleyton.dev@gmail.com**, com o e-mail da conta; o pedido é atendido em até **30 dias** (manual: a
mesma anonimização e a exclusão no Cognito). Esse é o link informado à Google Play.

## F-CONTA-003 — Versão visível no menu

O rodapé do menu lateral mostra a versão do site, com ou sem login, em texto pequeno abaixo da
conta: **Versão AAAA.MM.DD (commit)**, por exemplo `Versão 2026.12.02 (a50d10a)`. Data e commit
são gravados no build do deploy (Firebase Hosting). Por isso a versão muda a cada publicação do
site, que é o que chega ao Android pelo TWA ([ADR-0017](../../adr/0017-android-como-twa.md)). O
número do pacote na Play (`versionName`) não aparece aqui. Em desenvolvimento aparece `Versão dev`.
Serve para o suporte: quem relata um problema diz qual versão vê.

## Segurança dos dados (Google Play)

Coletados, opcionais, criptografados em trânsito e não compartilhados: nome, e-mail, IDs do usuário
(Funcionalidade do app; Gerenciamento de conta) e "outro conteúdo gerado pelo usuário", os envios
(Funcionalidade do app). O app não tem analytics, anúncios nem relatório de falhas.
