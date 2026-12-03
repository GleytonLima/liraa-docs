# ADR-0016: Escolher o país por um perfil, mantendo o método LIRAa explícito

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

Um comentário na Play Store perguntou se o app serve para Honduras. O app já fala espanhol e
inglês ([ADR-0015](0015-idiomas-com-troca-em-tempo-de-execucao.md)), mas o resto é brasileiro:

- **método**: o LIRAa e o LIA são metodologia do Ministério da Saúde do Brasil (amostra por
  estratos, sorteio de quarteirões, LIA abaixo de 2.000 imóveis, recipientes A1 a E, faixas de
  risco pelo IIP);
- **território**: municípios e UFs do IBGE;
- **entrega**: arquivos `.lira`/`.lia` do programa oficial brasileiro;
- **servidor**: o painel de envios é organizado por município do IBGE ([API de envios](../specs/funcionalidades/api-envios.md)).

A Estratégia de Gestão Integrada de Arbovírus de Honduras 2026 (OPAS/SESAL) **não define** índices,
limites de risco, método de amostragem nem tipos de recipiente. Ela afirma que as diretrizes
vigentes de vigilância entomológica estão desatualizadas e que as unidades de amostragem e os
limites de intervenção serão redefinidos (p. 67–68); o modelo novo será proposto pela OPAS e
ajustado pelo país (quadro 18). Ou seja: hoje não há regra hondurenha oficial para implementar.

## Decisão

O app terá um **perfil de país**, escolhido no cadastro do levantamento, que decide o que é do
país: divisão territorial e códigos, arquivo de entrega oficial, órgão citado no rodapé e se o
envio ao servidor está disponível. Começaremos com **Brasil** e **Honduras**.

O **método continua sendo o LIRAa/LIA brasileiro nos dois perfis**, e o app diz isso com todas as
letras quando o país não é o Brasil ("Método LIRAa — Ministério da Saúde do Brasil"). As regras do
método (faixas de risco, tipos de recipiente, amostragem) ficam isoladas na calculadora, prontas
para virar parâmetros do perfil quando um país publicar as suas — o que, para Honduras, depende do
redesenho previsto na EGI.

## Alternativas consideradas

- **Só traduzir e deixar o usuário digitar município livre**: rápido, mas sem códigos oficiais o
  levantamento não se cruza com nenhum dado do país, e esconder que o método é brasileiro pode
  enganar.
- **Implementar já um "método Honduras"**: não há norma publicada para seguir; seria inventar
  regras de saúde pública.
- **Esperar a norma hondurenha**: deixa sem resposta quem já pediu, sendo que o LIRAa pode ser útil
  como ferramenta de apoio enquanto isso, desde que identificado.

## Consequências

- Positivas: quem está em Honduras já consegue usar o app com os próprios municípios; nada muda
  para o Brasil; o perfil é o lugar certo para as regras de cada país no futuro.
- Negativas / custos: lista de departamentos e municípios de Honduras para manter; o envio ao
  servidor fica só no Brasil até o painel aceitar outros países; o glossário (F-IDI-004) precisa
  de revisão por alguém de Honduras.
- Riscos: alguém pode tomar os índices e faixas brasileiros como norma hondurenha — por isso o
  aviso de método é obrigatório e não pode ser escondido.

## Atualização (2026-12-02)

O perfil cobre 19 países da América Latina (listas COD-AB do OCHA). Com as organizações
([ADR-0018](0018-organizacoes-multi-tenant.md)), o envio ao servidor vale para todos os países; o
arquivo `.lira`/`.lia` continua só no Brasil.

## Referências

- Spec: [perfil de país](../specs/funcionalidades/perfil-pais.md).
- EGI-Arbovírus Honduras 2026: https://www.paho.org/sites/default/files/2026/08/egi-arbovirushonduras2026.pdf
- Manual do LIRAa (Ministério da Saúde, 2013).
