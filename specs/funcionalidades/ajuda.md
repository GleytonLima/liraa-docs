# Funcionalidade: Ajuda dentro do app

- **Status:** Implementada no `liraa-app` em 2026-12-01 (Ajuda dentro do app, com os principais conceitos e links para
  as páginas oficiais).
- **Base:** [idiomas](idiomas.md) (ADR-0015); [jornada](jornada.md); [fluxo do LIA](fluxo-lia.md);
  [perfil de país](perfil-pais.md); regras em [regras-negocio.md](../dominio/regras-negocio.md).

## Contexto

O app é usado por agentes e técnicos de endemias, muitas vezes no campo e sem internet. As specs e
ADRs deste repositório são para quem desenvolve. A Ajuda é outro texto: curto, por conceito e por
tarefa, nos três idiomas do app, e **dentro do app**, para funcionar offline (vai no service worker
com o resto do app). Um site à parte (GitHub Pages) não abriria sem rede.

## F-AJU-001 — Tela de Ajuda

1. Item **Ajuda** no menu lateral, abaixo de "Levantamentos", visível com ou sem login.
2. Rota `/ajuda` mostra o índice dos artigos e os artigos em seguida, na mesma página.
3. Rota `/ajuda/:artigo` abre a mesma tela já no artigo (para links de outras telas e para
   compartilhar). Artigo inexistente: abre o topo, sem erro.
4. Texto no idioma ativo; trocar o idioma troca a Ajuda na hora.
5. Links externos abrem em nova aba e dizem que precisam de internet.

## F-AJU-002 — Artigos

| Id | Assunto |
|---|---|
| `liraa-e-lia` | O que são o LIRAa e o LIA; quando o app usa cada um (RN-TIPO-001, RN-TIPO-002) |
| `etapas` | As etapas no app (6 no LIRAa, 4 no LIA), progresso e salvamento no aparelho |
| `estratos` | Estratos e plano amostral (RN-AMO-001, RN-AMO-002, RN-AMO-008) |
| `sorteio` | Bairros e sorteio de quarteirões; "Não levantar"; impressos (RN-SOR-001 a 004) |
| `consolidado` | O que digitar no consolidado; zero e vazio; crítica (RN-CON-001 a 003) |
| `recipientes` | Tipos de recipientes A1 a E (Manual do LIRAa, 2013, item 4.6.1) |
| `indices` | IIP, IB, índice por tipo de recipiente, perda na amostra e risco (RN-IND-001 a 006) |
| `entrega` | Revisão e entrega: arquivo `.lira`/`.lia`, PDF e envio opcional ao servidor |
| `organizacoes` | Organizações, organização ativa, convites e papéis ([organizações](organizacoes.md)) |
| `dados` | Onde ficam os dados (no aparelho), uso offline e cuidados ao trocar de aparelho |
| `fora-do-brasil` | Uso em outros países (F-PAIS-003, F-PAIS-004) |
| `excluir-conta` | Excluir conta e dados ([conta](conta.md), F-CONTA-002) |
| `documentos` | Documentos oficiais (lista abaixo) |

As faixas de risco seguem o Sistema LIRAa/LIA (RN-IND-006); a Ajuda não as atribui ao manual.

## F-AJU-003 — Documentos oficiais

Links conferidos em 2026-12-01 (respondem 200):

- Manual do LIRAa, Ministério da Saúde, 2013:
  <http://bvsms.saude.gov.br/bvs/publicacoes/manual_liraa_2013.pdf>
- Diretrizes Nacionais para Prevenção e Controle das Arboviroses Urbanas, 2025:
  <https://bvsms.saude.gov.br/bvs/publicacoes/diretrizes_nacionais_arboviroses_urbanas.pdf>
- Sistema LIRAa/LIA (download e instruções), SES-MG:
  <https://vigilancia.saude.mg.gov.br/index.php/liraa-lia/>
- Dengue e *Aedes aegypti* no Ministério da Saúde:
  <https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dengue>
- Manual do LIRAa em espanhol (Ministério da Saúde, 2015, cópia da SES-MG):
  <https://www.saude.mg.gov.br/wp-content/uploads/2016/03/levantamiento_rapido_indices_aedes_aegypti_liraa-36b.pdf>
- Dengue na OPAS/OMS, no idioma ativo: `https://www.paho.org/pt/topicos/dengue`,
  `/es/temas/dengue`, `/en/topics/dengue`.

## Critérios de aceite

1. O menu tem "Ajuda"; a tela abre sem internet depois da primeira visita ao app.
2. `/ajuda/recipientes` abre a tela no artigo dos recipientes.
3. Em espanhol, títulos e textos dos artigos estão em espanhol, e o link da OPAS é o de `/es/`.
4. Os três idiomas têm os mesmos artigos, na mesma ordem (teste automatizado).

## Fora do escopo (por ora)

- Link "Ajuda" contextual em cada etapa (pode usar `/ajuda/:artigo` depois).
- Busca dentro da Ajuda.
