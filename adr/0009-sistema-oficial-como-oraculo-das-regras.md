# ADR-0009: Usar o Sistema LIRAa/LIA oficial como referência das regras

- **Status:** Aceita
- **Data:** 2026-11-28
- **Decisores:** Gleyton Lima
- **Tipo:** Nova

## Contexto

O Manual do LIRAa (MS, 2013) descreve a metodologia do LIRAa, mas não traz várias regras que o
programa oficial aplica: o LIA não aparece no manual; as faixas de 100%, 33% e 20% e os cortes por
número de imóveis só existem no programa e em materiais estaduais. O TCC (2024) reconstruiu
algumas regras observando a tela do programa, sem acesso ao código.

Em 2026 o pacote oficial "LIRAa-LIA Municípios" (versão distribuída pela SES-MG, arquivos de
dezembro de 2020) foi analisado estaticamente: o executável é Delphi, os formulários e os eventos
foram extraídos e as rotinas de cálculo foram desmontadas, sem executar o programa.

## Decisão

Quando o manual for omisso ou ambíguo, o **comportamento do Sistema LIRAa/LIA oficial** é a
referência das regras do LIRAa App. Cada regra extraída é registrada em
[specs/dominio](../specs/dominio/regras-negocio.md) com ID `RN-*`, com a evidência em
[engenharia-reversa](../engenharia-reversa/sistema-liraa-lia-desktop.md) (rotina e endereço no executável) e o grau de
certeza (*confirmado* ou *provável*).

Divergências intencionais em relação ao programa oficial (por exemplo, corrigir um erro dele)
exigem ADR própria.

## Alternativas consideradas

- **Seguir só o manual de 2013** — deixa o LIA e os arredondamentos sem definição.
- **Interpretar livremente** — o resultado não bateria com o que as regionais recebem.

## Consequências

- Os testes da calculadora devem reproduzir os números do programa oficial para os mesmos dados.
- A análise vale para a versão analisada; versões futuras do programa oficial precisam ser
  comparadas de novo.
- O executável e o banco oficiais não são versionados neste repositório; só a documentação das
  regras.

## Referências

- [engenharia-reversa/sistema-liraa-lia-desktop.md](../engenharia-reversa/sistema-liraa-lia-desktop.md)
- Manual do LIRAa, MS, 2013.
- CEVS/RS, *Dúvidas frequentes LIRAa/LIA* e *Instruções para uso do Sistema LIRAa/LIA*.
