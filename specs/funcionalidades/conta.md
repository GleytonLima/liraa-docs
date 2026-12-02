# Funcionalidade: conta e exclusão de dados

- **Status:** Aprovada em 2026-12-02 (exclusão automática; envios anonimizados; pedidos por e-mail em
  até 30 dias).
- **Base:** [ADR-0007](../../adr/0007-autenticacao-com-cognito.md) (Cognito); [API de envios](api-envios.md);
  [ajuda](ajuda.md). Exigência da Google Play para apps que permitem criar conta: exclusão dentro do
  app e um link na web para pedir a exclusão.

## Contexto

O app funciona sem conta. A conta (Cognito, com Google ou e-mail e senha) só serve para enviar
levantamentos ao servidor e para a área de administração. Dados pessoais: nome, e-mail e o
identificador do Cognito (`sub`), gravados no login e em cada envio (`dados_recebimento.usuario`).

## F-CONTA-001 — Excluir conta

1. No menu da conta (rodapé do menu lateral), abaixo de "Sair", a ação **Excluir conta** (vermelha).
2. Confirmação com o que acontece: a conta (e-mail) é excluída; os envios continuam no painel, sem
   nome e e-mail; os levantamentos do aparelho não mudam; não dá para desfazer. Botões "Cancelar" e
   "Excluir conta".
3. Confirmada, o app chama `DELETE /conta` (autenticado). O servidor:
   1. **anonimiza** os envios da pessoa: troca `dados_recebimento.usuario` por
      `{ anonimizado: true, anonimizadoEm }` e mantém os índices (dado de saúde pública do município);
   2. **apaga** o usuário do Cognito (`AdminDeleteUser`, com o `cognito:username` do token).
   O id vem do token, nunca do pedido: cada pessoa só exclui a própria conta. Nessa ordem, uma falha
   no meio pode ser repetida sem deixar dado pessoal para trás.
4. Com sucesso, o app limpa a sessão neste aparelho e avisa "Conta excluída". Com erro, avisa e a
   conta continua.

**Critérios de aceite**

1. Um usuário comum (sem `admin-group`) exclui a própria conta; depois, os envios dele aparecem no
   painel sem nome e e-mail, e o login com a mesma conta Google cria um usuário novo.
2. Cancelar a confirmação não chama o servidor.

## F-CONTA-002 — Página de exclusão na web

`https://liraa.maolabs.com.br/ajuda/excluir-conta` (artigo da Ajuda, pt/es/en) explica o caminho
dentro do app, o que é apagado e o que continua. Quem não consegue entrar pede por e-mail a
**gleyton.dev@gmail.com**, com o e-mail da conta; o pedido é atendido em até **30 dias** (manual: a
mesma anonimização e a exclusão no Cognito). Esse é o link informado à Google Play.

## Segurança dos dados (Google Play)

Coletados, opcionais, criptografados em trânsito e não compartilhados: nome, e-mail, IDs do usuário
(Funcionalidade do app; Gerenciamento de conta) e "outro conteúdo gerado pelo usuário", os envios
(Funcionalidade do app). O app não tem analytics, anúncios nem relatório de falhas.
