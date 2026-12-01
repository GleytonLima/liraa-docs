# ADR-0015: Oferecer português, espanhol e inglês com troca em tempo de execução

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O LIRAa App só fala português. O dono do projeto quer o app em **português, espanhol e inglês**:
as telas, as mensagens de crítica da calculadora e os PDFs. Restrições:

- o app é offline-first ([ADR-0003](0003-app-ionic-angular-offline-first.md)) e distribuído como
  PWA ([ADR-0011](0011-pc-como-alvo-principal-pwa.md)): os três idiomas precisam funcionar sem
  internet, inclusive na primeira troca;
- boa parte do texto é montada em **funções puras**, fora do Angular (`jornada.ts`, `estratos.ts`,
  `impressos-sorteio.ts`), e testada sem injeção de dependência;
- as regras e as mensagens de crítica ficam na biblioteca de cálculo
  ([ADR-0004](0004-regras-de-calculo-em-biblioteca-separada.md)), que hoje devolve texto em
  português;
- os arquivos `.lira` e `.lia` seguem o formato do programa oficial brasileiro
  ([arquivos para a vigilância](../specs/funcionalidades/arquivos-svs.md)) e não podem mudar.

## Decisão

No `liraa-app`, usaremos um **módulo de idioma próprio e síncrono** (`src/app/i18n/`): os três
dicionários vão dentro do bundle, uma função `t(chave, parâmetros)` serve tanto às funções puras
quanto aos templates (pipe `t`), e a troca é **em tempo de execução**, por um seletor no menu. Na
primeira abertura vale o idioma do navegador (espanhol ou inglês, senão português); a escolha do
seletor fica salva no aparelho.

Na `liraa-calculadora-typescript`, as funções que devolvem texto (críticas, alertas de estrato e
PDFs) recebem um parâmetro opcional `idioma` (`"pt" | "es" | "en"`, padrão `"pt"`), com as
traduções dentro da própria biblioteca. Quem já usa a biblioteca não muda nada. Alertas que o app
precisa distinguir ganham um **código** estável, para que nenhuma decisão dependa do texto.

Os nomes técnicos seguem a terminologia usual da OPAS/OMS, num glossário único
([idiomas](../specs/funcionalidades/idiomas.md)). O conteúdo dos arquivos `.lira`/`.lia` não é
traduzido.

## Alternativas consideradas

- **i18n nativo do Angular (`@angular/localize`)**: gera um build por idioma (`/pt`, `/es`, `/en`).
  Trocar de idioma recarrega o app em outro endereço, o service worker e o deploy no Firebase
  ficam triplicados, e não alcança o texto das funções puras.
- **Transloco ou ngx-translate**: traduzem em tempo de execução, mas carregam os idiomas de forma
  assíncrona (por HTTP, de `assets/`, que o service worker só guarda depois do primeiro uso) e
  dependem do serviço injetado, o que não serve às funções puras nem aos testes delas. O que o app
  precisa (chave, parâmetros, plural simples) cabe em poucas linhas.
- **Traduzir as mensagens da calculadora no app** (mapeando o texto em português): quebra sem
  aviso quando a biblioteca muda uma frase. A tradução fica junto de quem escreve a mensagem.

## Consequências

- Positivas: troca imediata e offline desde a primeira vez; um só build e um só service worker;
  funções puras e testes continuam simples (sem idioma, tudo sai em português); a biblioteca
  continua compatível com quem não passa `idioma`.
- Negativas / custos: todo texto novo nasce em três idiomas (um teste falha se faltar uma chave ou
  um parâmetro); os dicionários pesam alguns KB no bundle; a calculadora ganha uma versão nova no
  npm; as traduções técnicas precisam de revisão de quem conhece a vigilância em cada país.
- O que passa a ser necessário: textos em `liraa-app/src/app/i18n/textos/<área>.ts`; números e
  datas formatados pelo idioma ativo; o glossário revisado antes de divulgar o app fora do Brasil.

## Referências

- Spec: [idiomas](../specs/funcionalidades/idiomas.md).
