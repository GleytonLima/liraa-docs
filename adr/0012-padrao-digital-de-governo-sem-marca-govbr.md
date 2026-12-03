# ADR-0012: Seguir o Padrão Digital de Governo, sem usar a marca gov.br

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O app pode ser usado por secretarias de saúde de todo o país. Os usuários principais (coordenadores
municipais, ver [ADR-0011](0011-pc-como-alvo-principal-pwa.md)) já usam sistemas públicos no
**Padrão Digital de Governo** (Design System gov.br), mantido pela Secretaria de Governo Digital.
O padrão traz tipografia (Rawline), cores, espaçamentos e componentes pensados para acessibilidade
em serviços públicos. Na apresentação da versão 4.0, a Secretaria de Governo Digital mencionou a
possibilidade de adoção por estados e municípios.

Ao mesmo tempo:

- o *Manual da marca gov.br* proíbe criar marcas da família gov.br sem autorização da Secretaria de
  Governo Digital;
- a Portaria SECOM-MCOM nº 7.508/2022 disciplina o padrão para órgãos e entidades do Executivo
  federal;
- o LIRAa App **não é** um sistema oficial do Ministério da Saúde. Usar a marca, a barra gov.br
  ou a aparência de serviço federal levaria o usuário a crer que é, num sistema que gera dados
  entregues às secretarias estaduais.

## Decisão

1. O app adota as **bases visuais do Padrão Digital de Governo**: tipografia, paleta, espaçamentos,
   raios, estados de foco e padrões de componentes (botões, campos, mensagens), aplicados como tema
   dos componentes Ionic via variáveis CSS.
2. O app **não usa** a marca gov.br, a barra gov.br, brasões, nem o nome ou a identidade do
   Ministério da Saúde. Mantém nome e símbolo próprios ("LIRAa").
3. O app informa no rodapé e na ajuda que **não é um sistema oficial** do Ministério da Saúde.
4. A marca gov.br e a identidade de um órgão só entram se um órgão público adotar o app
   oficialmente, com nova ADR e autorização de quem tem direito.
5. Antes de incluir pacotes de código do design system (CSS ou componentes), verificar a licença.

## Alternativas consideradas

- **Identidade visual própria** (primeira versão dos protótipos) — funciona, mas é menos familiar
  para servidores públicos e exige construir do zero o que o padrão já resolve.
- **Padrão completo com marca gov.br** — vedado sem autorização e enganoso para um app não oficial.
- **Trocar os componentes Ionic pelos componentes oficiais do design system** — dois kits de
  componentes no mesmo app aumentam o custo; reavaliar componente a componente depois do tema.

## Consequências

- O tema fica num único arquivo de variáveis no `liraa-app`; trocar de identidade no futuro é barato.
- A fonte Rawline precisa ser servida pelo próprio app (PWA offline). Nos protótipos, foi usada a
  Raleway com algarismos alinhados, que é a base da Rawline.
- O aviso de "não oficial" passa a ser requisito de interface.
- Os protótipos têm duas versões para comparação: identidade própria e Padrão Digital.

## Referências

- Padrões digitais — https://www.gov.br/governodigital/pt-br/padroes-digitais
- Manual da marca gov.br — https://www.gov.br/governodigital/pt-br/legislacao/gov-br/govbr-manualmarca.pdf
- Design System 4.0 (Serpro) — https://www.serpro.gov.br/menu/noticias/noticias-2024/design-system-4.0
- [ux/decisoes-de-experiencia.md](../ux/decisoes-de-experiencia.md)
