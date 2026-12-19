# Floredo 100% nuvem (sem PC 24h, sem Alexa)

Critério do Gustavo: nada de PC ligado em casa. Cérebro na nuvem.

## Arquitetura
- **OpenClaw (nuvem)**: cérebro/voz do Floredo, wake word **"Floredo"** no app/painel (celular/tablet parede), não Alexa.
- **Backend Node (porta 3000)**: deploy nuvem (Render/Railway/Hostinger VPS), Mongo Atlas grátis.
- **Home Assistant Cloud / Nabu Casa ou HA em VPS**: Sonoff, portão, luz, música.
- **Frigate**: eventos pessoa/carro -> painel com foto, câmera, hora + alerta celular.
- **Câmeras**: ICSee (usuário/senha) + RTMP/RTSP via variáveis secretas (nunca no repo público).
- **Alarme**: Contact ID (VET e recentes). Fulltime fora.
- **Alexa**: sai. Não chamar "Alexa"; só "Floredo". Conta Alexa só p/ migrar dispositivos, depois desliga.

## Deploy (passo único)
1. Render/Railway: conectar este repo, usar `deploy/render.yaml`.
2. Preencher variáveis secretas (Mongo Atlas, RTMP_*, Contact ID, OpenClaw token).
3. Abrir painel no tablet/celular: falar "Floredo".
