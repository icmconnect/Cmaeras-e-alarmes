# Floredo na Alexa (skill) + satélite ESP32

## Verdade primeiro
- Dot 5 sem abrir: só skill oficial. Wake continua **Alexa**; depois de
  "Alexa, abre Floredo", quem responde é o Floredo.
- **OpenClaw não está rodando ainda**: no repo ele é módulo documentado
  (Fase 4/8, `docs/floredo-modulos/`), com token em variável de ambiente.
  Não há skill OpenClaw pronta para Alexa. A skill abaixo é nossa e chama
  o OpenClaw quando ele subir (endpoint OpenAI-compatível).

## O que entrou
- `app/api/alexa/route.ts` — endpoint da skill (Launch, pergunta livre,
  ajuda, parar). Trava por `ALEXA_SKILL_ID` + timestamp anti-replay.
  Sem `OPENCLAW_BASE_URL`/`OPENCLAW_TOKEN`, responde fallback honesto.
- `middleware.ts` — libera só `/api/alexa` da trava Basic Auth.
- `alexa-skill/skill.json` + `interactionModels/custom/pt-BR.json` —
  manifesto e modelo de voz (invocation: **floredo**).

## Para ligar (precisa login do Gustavo)
1. developer.amazon.com → Alexa → Create Skill "Floredo", pt-BR, Custom.
2. Importar `skill.json` e o modelo pt-BR (ou colar no JSON Editor).
3. Endpoint HTTPS: `https://floredo.connectid.com.br/api/alexa`
4. Copiar o Skill ID → variável `ALEXA_SKILL_ID` na Hostinger + rebuild.
5. Testar no console e na Dot 5: "Alexa, abre Floredo".

## Satélite ESP32 (wake "Floredo" de verdade, sem Alexa)
Mais fácil e barato que mexer na Dot 5. Peças:
- **ESP32-S3 N16R8** (PSRAM é obrigatória p/ wake word; ESP32 clássico
  sem PSRAM não aguenta — serve só como botão/sensor).
- Microfone I2S **INMP441**.
- Amplificador I2S **MAX98357A** + alto-falante 3W 4Ω.
- LED (anel ou simples), botão físico, fonte USB-C 5V/2A, caixinha.

Software: **ESPHome** `voice_assistant` + `micro_wake_word`
(modelo "ei, floredo" treinado) → Home Assistant Assist
(Whisper ouve → OpenClaw pensa → Piper fala). Um por cômodo, custo baixo,
sem nuvem Amazon. Home Assistant/OpenClaw rodam no servidor de casa ou
nuvem já paga — o ESP32 é só ouvido/boca.
