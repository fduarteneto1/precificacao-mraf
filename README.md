# Precificação MRAF — migrada para o Gestão 360º BKP

A ferramenta de precificação de microrrevestimento asfáltico a frio (MRAF) virou **módulo do Gestão 360º BKP**
(aba **Precificação**), em dezembro de 2026. O acesso passou a ser o login do próprio Gestão 360º e as
simulações ficam na planilha da equipe.

- Novo endereço: <https://gestao360-bkp.netlify.app>
- Código do módulo: `precificacao.js`, no repositório `fduarteneto1/dmt` (documentado no README de lá).

## O que sobrou aqui
- `index.html` — só um aviso apontando para o Gestão 360º. A ferramenta não funciona mais por este endereço.
- `apps-script.gs` — o Apps Script da planilha antiga ("BKP - Simulações Precificação MRAF"), guardado para
  consulta. As simulações antigas continuam nessa planilha e **não** foram levadas para o módulo novo.

A versão que funcionava está no histórico do Git (commit anterior a esta mudança).
