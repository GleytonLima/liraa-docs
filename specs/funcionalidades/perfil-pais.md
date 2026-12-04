# Funcionalidade: perfil de país (Brasil, América Latina e países de língua portuguesa)

- **Status:** Aprovada em 2026-12-01 (Brasil e Honduras); ampliada no mesmo dia para os 19 países de
  língua espanhola e portuguesa da América Latina. Implementados no `liraa-app` (2026-12-01):
  F-PAIS-001, F-PAIS-002, o aviso do F-PAIS-003 no cadastro e na Revisão, e do F-PAIS-004 a parte
  de esconder o arquivo fora do Brasil (o envio à organização vale em todos os países, ADR-0018). Concluídos em
  2026-12-03: aviso no PDF de índices (calculadora 0.0.8), Entrega fora do Brasil concluída pelo PDF,
  rodapé (ver F-PAIS-004) e nomes acentuados de Honduras. Ampliada em 2026-12-03 para os países de
  língua portuguesa: Angola, Cabo Verde, Guiné-Bissau, Moçambique, Portugal, São Tomé e Príncipe e
  Timor-Leste (26 países ao todo).
- **Base:** [ADR-0016](../../adr/0016-perfil-de-pais.md); [idiomas](idiomas.md) (ADR-0015);
  [jornada](jornada.md); [arquivos para a vigilância](arquivos-svs.md); [API de envios](api-envios.md).
- **Origem:** comentário na Play Store perguntando se o app serve para Honduras.

## Contexto

O método do app é o LIRAa/LIA do Ministério da Saúde do Brasil. Fora do Brasil não há, em geral, um
método oficial equivalente que o app possa seguir; Honduras, por exemplo, está redesenhando as
diretrizes de vigilância entomológica (EGI-Arbovírus 2026, ver ADR-0016). O perfil de país separa o
que é **do país** (território, entrega, órgão) do que é **do método** (cálculos), sem fingir que o
método brasileiro é norma de outro país.

## F-PAIS-001 — Escolha do país

1. O cadastro do levantamento tem o campo **País**, antes do município, com os 26 países abaixo:
   Brasil no topo e os demais em ordem alfabética do nome no idioma ativo.
2. Valor inicial: o país do último levantamento criado no aparelho; no primeiro, Brasil — exceto
   com o app em espanhol, quando o campo começa vazio e é obrigatório (não adivinhamos o país).
3. O país fica gravado no levantamento (`pais`, código ISO 3166-1 alfa-2: `"BR"`, `"HN"`, `"MX"`…).
   Levantamentos antigos, sem o campo, são do Brasil.
4. Trocar o país de um levantamento com município escolhido limpa o município (pede confirmação).
   Enquanto a confirmação não vem, o município escolhido continua exibido com o próprio código.

**Critérios de aceite**

1. Um levantamento antigo abre como Brasil, sem mudança alguma.
2. Com Honduras escolhido, a busca de município encontra "La Ceiba – Atlántida" e não encontra
   "Alvarães".

## F-PAIS-002 — Território

O Brasil usa a lista do IBGE (`estados.json`, 27 UFs, 5.570 municípios). Portugal usa a CAOP 2025
da Direção-Geral do Território (licença CC BY 4.0). Os demais usam o COD-AB (*Subnational
Administrative Boundaries*) do OCHA/HDX, licença **CC BY-IGO**. As duas licenças exigem citar a
fonte: o app mostra o crédito ("Municípios: OCHA/HDX, a partir de {fonte}"; em Portugal, "Municípios:
{fonte}") junto da busca.

| País | Nível usado | Unidade | Quantidade | Agrupado por | Origem no HDX |
|---|---|---|---|---|---|
| Argentina (AR) | 2 | departamento / partido | 525 | província | Instituto Geográfico Nacional |
| Bolívia (BO) | 3 | município | 339 | departamento | Ministerio de Desarrollo Rural y Tierras |
| Chile (CL) | 3 | comuna | 345 | região | Biblioteca del Congreso Nacional |
| Colômbia (CO) | 2 | município | 1.122 | departamento | DANE |
| Costa Rica (CR) | 2 | cantão | 84 | província | INEC |
| Cuba (CU) | 2 | município | 168 | província | **GADM** |
| El Salvador (SV) | 3 | distrito (antigo município) | 266 | departamento | **GADM** |
| Equador (EC) | 2 | cantão | 223 | província | INEC |
| Guatemala (GT) | 2 | município | 342 | departamento | CONRED |
| Honduras (HN) | 2 | município | 298 | departamento | SINIT/SEPLAN |
| México (MX) | 2 | município | 2.457 | estado | INEGI |
| Nicarágua (NI) | 2 | município | 153 | departamento | **GADM** |
| Panamá (PA) | 2 | distrito | 76 | província | **GADM** |
| Paraguai (PY) | 2 | distrito | 263 | departamento | INE |
| Peru (PE) | 3 | distrito | 1.873 | província, departamento | Instituto Geográfico Nacional |
| República Dominicana (DO) | 3 | município | 155 | província | Oficina Nacional de Estadística |
| Uruguai (UY) | 1 | departamento | 19 | — | **GADM** |
| Venezuela (VE) | 2 | município | 336 | estado | Instituto Nacional de Estadística |
| Angola (AO) | 2 | município (divisão anterior a 2024) | 161 | província | **GADM** e INE |
| Cabo Verde (CV) | 1 | concelho | 22 | ilha | SALB (Nações Unidas) |
| Guiné-Bissau (GW) | 2 | setor | 39 | região | SALB (Nações Unidas) |
| Moçambique (MZ) | 2 | distrito | 161 | província | INE |
| Portugal (PT) | — | concelho (município) | 308 | distrito ou ilha | CAOP 2025, Direção-Geral do Território (fora do HDX) |
| São Tomé e Príncipe (ST) | 1 | distrito | 7 | ilha | **GADM** |
| Timor-Leste (TL) | 1 | município | 13 | — | OMS |

Escolhas que não são óbvias:

- **El Salvador**: desde maio de 2024 são 44 municípios e 262 distritos (os municípios antigos). O
  app usa os distritos, que correspondem às cidades onde o trabalho de campo acontece.
- **Uruguai**: o nível 2 do HDX só tem nomes provisórios ("n.a2"); o app usa os 19 departamentos,
  que lá são o governo local principal (intendências).
- **Argentina**: o HDX não tem os municípios; o nível 2 são departamentos/partidos.
- **Peru**: há distritos homônimos; o agrupamento mostra "província, departamento".
- **República Dominicana**: o prefixo "Municipio" dos nomes foi retirado.
- **Angola**: a reforma de 2024 passou o país para 21 províncias e 326 municípios; o HDX ainda tem a
  divisão anterior (18 províncias, 161 municípios). Até sair uma lista nova, quem trabalha num
  município novo escolhe o município de origem.
- **Cabo Verde**: os 22 concelhos aparecem agrupados pela ilha (o código da região é o do país, `CV`).
- **Moçambique**: as capitais provinciais são distritos à parte ("Cidade de Pemba"). A Cidade de
  Maputo vem nos seus 7 distritos municipais (KaMpfumo, Nhlamankulo…), todos encontrados pela busca
  "Maputo".
- **Guiné-Bissau**: a capital é o "Setor Autónomo de Bissau", encontrado também por "Bissau".
- **São Tomé e Príncipe**: os 6 distritos da ilha de São Tomé e a Região Autónoma do Príncipe (distrito
  de Pagué), encontrada também por "Pagué" e "Santo António"; Água Grande também por "São Tomé".
- **Timor-Leste**: a lista é de 2020 e não tem Ataúro, município desde 2022; quem trabalha lá escolhe
  Díli, que a busca também acha por "Ataúro". Oecussi também é encontrado por "Oé-Cusse" e "Pante
  Macassar".
- **Portugal**: o código é o DTMN da CAOP com a sigla (`PT1106` é Lisboa); a região é o distrito no
  Continente e a ilha nos Açores e na Madeira ("Ilha da Madeira (Madeira)").
- Haiti fica de fora enquanto o app não falar francês.

**Modelo.** O código do município fica em `municipioIBGE` no Brasil e em `municipioCodigo` nos demais
(P-code do HDX: sigla do país + dígitos, ex. `HN0801`, `MX14039`), para não misturar sistemas de
código. `municipioUF` guarda a sigla da UF no Brasil e o nome do agrupamento nos demais (ex.:
"Francisco Morazán"), que é o que aparece nos títulos. A busca aceita o código com ou sem a sigla.

**Carregamento.** A lista do Brasil vai no app; as outras 25 são arquivos à parte (0,3 a 90 KB),
carregados quando o país é escolhido e guardados pelo service worker para uso offline.

**Outros nomes.** A busca também acha o município por nomes conhecidos que não são o oficial: em
Honduras, a capital é o município "Distrito Central" e é encontrada por "Tegucigalpa" e
"Comayagüela".

**Qualidade dos dados (listas geradas em 2026-12-01):**

- Honduras e Peru vêm quase sem acentos. Em Honduras, os 18 departamentos foram acentuados à mão e,
  em 2026-12-03, 75 municípios pela lista da Wikipédia em espanhol (Anexo:Municipios de Honduras,
  revisão de 13/03/2026), casando nome sem acento dentro do departamento; nomes que diferem além do
  acento ficaram como no HDX (ex.: "Wampusirpi", "San Juan de Flores"). Peru: pendência.
- Algumas listas são de anos anteriores (ex.: Panamá tem 76 distritos no HDX; hoje são mais).
- Cabo Verde, Guiné-Bissau e parte de Moçambique vinham sem acentos; foram acentuados à mão em
  2026-12-03 (ex.: "São Lourenço dos Órgãos", "Bafatá", "Gurúè").
- Em Honduras, seis municípios têm nomes diferentes entre camadas do HDX (ex.: HN0413 "Nueva
  Arcadia" × "La Entrada"); vale o da camada de limites.

## F-PAIS-003 — Método e aviso

1. O método é o LIRAa/LIA em todos os perfis (cálculos da calculadora, sem mudança).
2. Fora do Brasil, a tela de cadastro, a Revisão e o PDF de índices mostram o aviso fixo
   **"Método LIRAa — Ministério da Saúde do Brasil. Índices e faixas de risco seguem a norma
   brasileira."** (traduzido). O aviso não pode ser fechado.
3. As faixas de risco (RN-IND-006) e a classificação de recipientes A1 a E aparecem com a mesma
   nota. Quando um país publicar as suas regras, elas entram como parâmetros do perfil, por nova
   spec.

**Critério de aceite:** fora do Brasil, a Revisão mostra o aviso acima do risco do município.

## F-PAIS-004 — Entrega e envio

| | Brasil | Demais países |
|---|---|---|
| Arquivo `.lira`/`.lia` | Sim (F-ARQ-004) | **Não** — o arquivo é do programa oficial brasileiro |
| PDF de índices | Sim | Sim, com o aviso de método |
| Envio ao servidor | Sim (opcional) | Sim (opcional), para a organização ativa ([organizações](organizacoes.md)) |
| Rodapé | "Não é um sistema oficial do Ministério da Saúde do Brasil nem de outro governo." | o mesmo |

No LIRAa, a etapa de Entrega fora do Brasil oferece o PDF de índices (com o aviso de método em todas
as páginas) e se conclui ao baixá-lo; como o arquivo, o PDF fica "desatualizado" se os dados mudarem
depois. O LIA não tem PDF de índices: fora do Brasil, a Entrega dele se conclui pelo envio.

**Rodapé (decisão de 2026-12-03):** o rodapé aparece nas telas de lista e de Ajuda, que não pertencem
a um levantamento, então não há país para citar. Um texto só, que nega vínculo com qualquer governo,
serve a todos os países e atende à política da Google Play (app com informação de governo).

**Critério de aceite:** fora do Brasil, a Entrega não mostra "Baixar arquivo .lia"; mostra o envio à
organização ativa.

## F-PAIS-005 — Fora do escopo

- Regras de amostragem, faixas de risco ou tipos de recipiente próprios de outros países.
- Haiti e países do Caribe não hispânicos.
- Guiné Equatorial (o português é língua oficial, mas não de uso corrente) e Macau.

## Pendências

- **Licença do GADM**: Cuba, El Salvador, Nicarágua, Panamá, Uruguai, Angola e São Tomé e Príncipe
  vêm do GADM no HDX. O HDX
  publica como CC BY-IGO, mas os termos do GADM permitem só uso não comercial e restringem a
  redistribuição. Confirmar antes de divulgar o app nesses países, ou trocar por fonte oficial.
- Nomes acentuados do Peru (fonte oficial: INEI/IGN do Peru).
- Angola pela divisão de 2024 e Ataúro em Timor-Leste, quando houver lista publicada.
- Revisão do glossário em espanhol (F-IDI-004) por quem trabalha com vigilância nesses países.
- Perguntar a quem comentou na Play Store qual formulário/método usa hoje.
