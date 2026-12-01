# Funcionalidade: perfil de país (Brasil e Honduras)

- **Status:** Aprovada em 2026-12-01; não implementada (ver "Pendências antes de implementar").
- **Base:** [ADR-0016](../../adr/0016-perfil-de-pais.md); [idiomas](idiomas.md) (ADR-0015);
  [jornada](jornada.md); [arquivos para a vigilância](arquivos-svs.md); [API de envios](api-envios.md).
- **Origem:** comentário na Play Store perguntando se o app serve para Honduras.

## Contexto

O método do app é o LIRAa/LIA do Ministério da Saúde do Brasil. Honduras não tem hoje um método
oficial equivalente publicado: a EGI-Arbovírus 2026 diz que as diretrizes de vigilância
entomológica serão redesenhadas, inclusive as unidades de amostragem e os limites de intervenção
(ver ADR-0016). O perfil de país separa o que é **do país** (território, entrega, órgão) do que é
**do método** (cálculos), sem fingir que o método brasileiro é norma de outro país.

## F-PAIS-001 — Escolha do país

1. O cadastro do levantamento tem o campo **País**, antes do município: Brasil ou Honduras.
2. Valor inicial: o país do último levantamento criado no aparelho; no primeiro, Brasil — exceto
   com o app em espanhol, quando o campo começa vazio e é obrigatório (Honduras não é o único país
   de língua espanhola; não adivinhamos).
3. O país fica gravado no levantamento (`pais`: `"BR"` | `"HN"`). Levantamentos antigos, sem o
   campo, são do Brasil.
4. Trocar o país de um levantamento com município escolhido limpa o município (pede confirmação).

**Critérios de aceite**

1. Um levantamento antigo abre como Brasil, sem mudança alguma.
2. Com Honduras escolhido, a busca de município encontra "La Ceiba – Atlántida" e não encontra
   "Alvarães".

## F-PAIS-002 — Território

| | Brasil | Honduras |
|---|---|---|
| Divisão acima do município | UF (27) | Departamento (18) |
| Código do município | IBGE, 7 dígitos | INE/SESAL, 4 dígitos (departamento + município) — *provável, confirmar a fonte* |
| Lista | `estados.json` (IBGE) | `honduras.json` (a criar: 18 departamentos, 298 municípios) |
| Rótulo do código | "IBGE" | "Código" |

O modelo guarda o código em `municipioIBGE` hoje. No Brasil continua assim; para Honduras, o
código vai em `municipioCodigo` e `municipioIBGE` fica vazio, para não misturar sistemas de código.
A UF/departamento continua em `municipioUF` (rótulo muda pelo país).

## F-PAIS-003 — Método e aviso

1. O método é o LIRAa/LIA em todos os perfis (cálculos da calculadora, sem mudança).
2. Fora do Brasil, a tela de cadastro, a Revisão e o PDF de índices mostram o aviso fixo
   **"Método LIRAa — Ministério da Saúde do Brasil. Índices e faixas de risco seguem a norma
   brasileira."** (traduzido). O aviso não pode ser fechado.
3. As faixas de risco (RN-IND-006) e a classificação de recipientes A1 a E aparecem com a mesma
   nota. Quando um país publicar as suas regras, elas entram como parâmetros do perfil, por nova
   spec.

**Critério de aceite:** com Honduras, a Revisão mostra o aviso acima do risco do município.

## F-PAIS-004 — Entrega e envio

| | Brasil | Honduras |
|---|---|---|
| Arquivo `.lira`/`.lia` | Sim (F-ARQ-004) | **Não** — o arquivo é do programa oficial brasileiro |
| PDF de índices | Sim | Sim, com o aviso de método |
| Envio ao servidor | Sim (opcional) | **Não**, até o painel aceitar outros países |
| Rodapé | "Não é um sistema oficial do Ministério da Saúde." | "No es un sistema oficial de la Secretaría de Salud de Honduras." |

Sem arquivo nem envio, a etapa de Entrega de Honduras oferece o PDF de índices e se conclui ao
baixá-lo (F-JOR-002 ganha esse caso).

**Critério de aceite:** com Honduras, a Entrega não mostra "Baixar arquivo .lia" nem "Enviar ao
servidor", e baixar o PDF conclui a etapa.

## F-PAIS-005 — Fora do escopo

- Regras de amostragem, faixas de risco ou tipos de recipiente próprios de Honduras (dependem do
  redesenho previsto na EGI-Arbovírus 2026).
- Outros países além de Brasil e Honduras.
- Painel de envios por país.

## Pendências antes de implementar

- Fonte oficial e licença da lista de departamentos e municípios de Honduras, com os códigos.
- Revisão do glossário em espanhol (F-IDI-004) por alguém que trabalhe com vigilância em Honduras
  (ex.: "manzana", "inmueble" ou "vivienda").
- Perguntar a quem comentou na Play Store qual formulário/método usa hoje.
