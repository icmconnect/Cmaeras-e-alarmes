# Câmeras RTMP manuais

Cadastro manual das câmeras RTMP (links recebidos do Gabriel Anselmo em 11/11),
já ligadas na rota autenticada `GET /api/cameras` (ver
`backend/src/config/rtmpCameras.js`).

## Por que os links não estão no código

Este repositório é **público** e a URL RTMP contém a chave do stream.
Gravar os links aqui exporia as câmeras para qualquer pessoa. Por isso cada
câmera lê sua URL de uma variável de ambiente, definida só no servidor
(Hostinger/Render) ou no painel Secrets do AI Studio.

## Variáveis para preencher (valor = link RTMP de cada câmera)

| Câmera | Variável de ambiente |
| --- | --- |
| Sala Recepção (Detect) | `RTMP_SALA_RECEPCAO_DETECT` |
| GR Team | `RTMP_GR_TEAM` |
| Academia | `RTMP_ACADEMIA` |
| Cartório - Sala de Trabalho | `RTMP_CARTORIO_SALA_TRABALHO` |
| Cartório - Entrada Rua | `RTMP_CARTORIO_ENTRADA_RUA` |
| Cartório - Corredor Lateral | `RTMP_CARTORIO_CORREDOR_LATERAL` |
| Cartório - Sala TI | `RTMP_CARTORIO_SALA_TI` |

Sem a variável preenchida, a câmera aparece no sistema com status
`sem-stream`. Com a variável, aparece `online` e o `streamUrl` é entregue
apenas na rota autenticada, para o player/Frigate consumir.

## Próximo passo (IA nas câmeras)

Com as variáveis preenchidas no servidor, o Frigate consome os mesmos
streams RTMP para detecção de pessoa/carro/movimento e dispara o alerta
com foto, câmera e hora no painel.
