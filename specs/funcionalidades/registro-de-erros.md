# Funcionalidade: registro de erros do servidor sem dados pessoais

- **Status:** Aprovada e implementada no `liraa-backend-serverless` em 2026-12-03.
- **Base:** [conta e exclusão de dados](conta.md) (dados pessoais que o servidor guarda);
  [API de envios](api-envios.md); [ADR-0005](../../adr/0005-backend-serverless-na-aws.md)
  (serverless na AWS).

## Contexto

As três Lambdas (validador, processador e gestão) gravavam no CloudWatch Logs o evento inteiro da
requisição e o corpo de cada envio. Com isso iam para o registro o token de login, o nome, o e-mail e
o identificador de quem enviou. A exclusão de conta (F-CONTA-001) apagava a pessoa do banco, mas não
desses registros. Ao mesmo tempo, ninguém ficava sabendo de uma falha: um erro 500 ou um envio que
não chegava ao banco só apareciam quando alguém abria o CloudWatch.

## F-LOG-001 — Uma linha por fato, só com o necessário

1. Cada linha do registro é um JSON com `nivel` (`info` ou `erro`), `evento` (nome curto, por
   exemplo `envio.aceito`, `envio.gravado`, `rota.recusada`, `processador.falha`) e os campos que
   ajudam a investigar: organização, código do município, id do envio, rota, situação HTTP,
   quantidade e código da requisição.
2. **Nunca** vão para o registro: token, claims, nome, e-mail, identificador da conta (`sub`,
   `Google_…`), cabeçalhos nem o corpo do envio.
3. Recusa por schema registra só **onde** e **qual regra** falhou (`/dados/iip type`), nunca o valor
   digitado.
4. Implementação: `lambda/registro.js` (funções `info` e `erro`). As Lambdas não usam `console.log`
   diretamente.

## F-LOG-002 — Proteção contra descuido

1. Campos com nome de dado pessoal (`email`, `nome`, `name`, `usuario`, `sub`, `username`, `claims`,
   `token`, `authorization`, `headers`, `body`, `corpo`, `registro`) são descartados, também dentro
   de objetos.
2. Todo texto passa por uma limpeza: e-mail vira `[e-mail]`, token JWT vira `[token]` e usuário do
   Google vira `[usuário]`. Textos longos são cortados em 300 caracteres.
3. Testes conferem que, num envio aceito, numa recusa e numa falha, a saída não traz nada da pessoa.

## F-LOG-003 — Falha inesperada

1. Uma falha inesperada é registrada com nível `erro`: o tipo do erro, a mensagem limpa e até 8 linhas
   da pilha (arquivo e linha do código).
2. **Validador e gestão** respondem 500 com uma mensagem genérica e o campo `codigo` (o id da
   requisição na Lambda), que também aparece no texto ("Código: …"). O texto interno do erro não vai
   para o app. Com o código, o suporte acha a linha no registro.
3. **Processador**: registra a falha com o número da tentativa e lança um erro novo, sem o texto
   original. A fila tenta mais duas vezes e, na terceira falha, manda a mensagem para a DLQ
   (`liraa-registros-validados-dlq`), que a guarda por 14 dias.
4. Recusas previstas (400, 403, 404, 409) são `info`, não `erro`.

## F-LOG-004 — Alertas por e-mail

1. Um filtro de métrica conta as linhas `ERROR` das três Lambdas (métrica `LIRAa/ErrosNoServidor`).
   O alarme `liraa-erros-no-servidor` dispara com 1 erro em 5 minutos.
2. O alarme `liraa-envio-na-dlq` dispara quando há mensagem na DLQ, ou seja, envio perdido até alguém
   reprocessar. Ele também avisa quando a DLQ volta a ficar vazia.
3. Os dois alarmes avisam o tópico SNS `liraa-alertas`. O e-mail inscrito vem do secret
   `ALERTAS_EMAIL` do GitHub, porque o repositório é público. A AWS manda um e-mail de confirmação na
   primeira vez. Sem o secret, os alarmes existem, mas ninguém é avisado.
4. Os registros ficam **30 dias** no CloudWatch (antes eram 3). Como não têm dados pessoais, a
   exclusão de conta não precisa apagá-los.
5. Infraestrutura: `infra/alertas.tf`.

## Fora do escopo

- Erros do app no aparelho: o app funciona sem conexão e não manda erro para o servidor.
- Mostrar o código do erro 500 no app: o app ainda mostra a própria mensagem de falha.
