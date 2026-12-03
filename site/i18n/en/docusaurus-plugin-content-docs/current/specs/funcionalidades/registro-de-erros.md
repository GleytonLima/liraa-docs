# Feature: server error logging without personal data

- **Status:** Approved and implemented in `liraa-backend-serverless` on 2026-12-03.
- **Basis:** [account and data deletion](conta.md) (personal data the server keeps);
  [submissions API](api-envios.md); [ADR-0005](../../adr/0005-backend-serverless-na-aws.md)
  (serverless on AWS).

## Context

The three Lambdas (validator, processor and management) wrote the whole request event and the body of
each submission to CloudWatch Logs. That put the login token, the name, the email and the identifier
of the sender in the logs. Account deletion (F-CONTA-001) removed the person from the database, but
not from those logs. At the same time, nobody learned about a failure: a 500 error or a submission
that never reached the database only showed up when someone opened CloudWatch.

## F-LOG-001 — One line per fact, only what is needed

1. Each log line is a JSON object with `nivel` (`info` or `erro`), `evento` (a short name such as
   `envio.aceito`, `envio.gravado`, `rota.recusada`, `processador.falha`) and the fields that help an
   investigation: organization, municipality code, submission id, route, HTTP status, count and
   request code.
2. **Never** logged: token, claims, name, email, account identifier (`sub`, `Google_…`), headers or
   the submission body.
3. A schema rejection logs only **where** and **which rule** failed (`/dados/iip type`), never the
   typed value.
4. Implementation: `lambda/registro.js` (functions `info` and `erro`). The Lambdas do not call
   `console.log` directly.

## F-LOG-002 — Protection against mistakes

1. Fields named after personal data (`email`, `nome`, `name`, `usuario`, `sub`, `username`, `claims`,
   `token`, `authorization`, `headers`, `body`, `corpo`, `registro`) are dropped, also inside nested
   objects.
2. Every text is cleaned: an email becomes `[e-mail]`, a JWT token `[token]` and a Google user
   `[usuário]`. Long texts are cut at 300 characters.
3. Tests check that for an accepted submission, a rejection and a failure, the output carries nothing
   about the person.

## F-LOG-003 — Unexpected failure

1. An unexpected failure is logged at level `erro`: the error type, the cleaned message and up to 8
   stack lines (code file and line).
2. **Validator and management** answer 500 with a generic message and the `codigo` field (the Lambda
   request id), which also appears in the text ("Código: …"). The internal error text does not reach
   the app. With the code, support finds the line in the log.
3. **Processor**: logs the failure with the attempt number and throws a new error without the
   original text. The queue tries two more times and, on the third failure, sends the message to the
   DLQ (`liraa-registros-validados-dlq`), which keeps it for 14 days.
4. Expected rejections (400, 403, 404, 409) are `info`, not `erro`.

## F-LOG-004 — Email alerts

1. A metric filter counts the `ERROR` lines of the three Lambdas (metric `LIRAa/ErrosNoServidor`).
   The alarm `liraa-erros-no-servidor` fires on 1 error in 5 minutes.
2. The alarm `liraa-envio-na-dlq` fires when there is a message in the DLQ, that is, a submission lost
   until someone reprocesses it. It also notifies when the DLQ is empty again.
3. Both alarms notify the SNS topic `liraa-alertas`. The subscribed email comes from the GitHub
   secret `ALERTAS_EMAIL`, because the repository is public. AWS sends a confirmation email the first
   time. Without the secret, the alarms exist but nobody is notified.
4. Logs are kept for **30 days** in CloudWatch (it used to be 3). Since they hold no personal data,
   account deletion does not need to remove them.
5. Infrastructure: `infra/alertas.tf`.

## Out of scope

- App errors on the device: the app works offline and does not send errors to the server.
- Showing the 500 error code in the app: the app still shows its own failure message.
