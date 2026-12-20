# Floredo: cérebro + casa (Sonoff, Smart Home, PPA)

## Verdade curta
- Alexa não entrega os dispositivos para outro sistema: cada skill
  (eWeLink, Smart Life, PPA ON) só enxerga a própria conta. Para o
  Floredo controlar, ele entra nas mesmas contas via Home Assistant.
- Sem login nessas contas e sem Home Assistant rodando, nada é puxado.
  Senha nunca pelo chat: cartão seguro / campo protegido do hPanel.

## Inventário (o que Gustavo relatou na Alexa)
| Na Alexa | Conta real | Ponte p/ Floredo |
|---|---|---|
| Sonoff | eWeLink | HA + SonoffLAN (HACS) ou add-on eWeLink |
| Smart Home | provável Smart Life/Tuya (confirmar) | HA integração Tuya (QR no app) |
| PPA (portão) | PPA ON | sem integração HA conhecida: manter skill Alexa ou relé ESP32/Sonoff no contato do motor |
| Câmeras ICSee/RTMP | ICSee | já cadastradas; alerta na nuvem |
| Alarme Contact ID | central | módulo já no repo; falta IP/ponte |

## Cérebro sem pagar
1. Gemini grátis (AI Studio, sem cartão): criar chave, colar em
   `GEMINI_API_KEY` na Hostinger preservando as outras variáveis,
   `GEMINI_MODEL=gemini-3.5-flash-lite`, rebuild. Código já chama.
2. OpenClaw: não roda na Hostinger compartilhada nem tem URL pública;
   entra depois atrás do Home Assistant (`OPENCLAW_BASE_URL`).
   `OPENCLAW_TOKEN` já existe na Hostinger, sozinho não liga nada.

## Home Assistant (ponte da casa)
- Precisa rodar 24h em algum lugar: nuvem já paga não serve
  (Hostinger compartilhada não roda HA). Opções sem custo novo:
  ESP32 não roda HA; mini-PC/Raspberry em casa ou VPS grátis.
  Conflita com "sem PC 24h" — decisão do Gustavo.
- Código pronto: `app/api/floredo/route.ts` chama HA com
  `HA_BASE_URL` + `HA_TOKEN` + allowlist `FLOREDO_HA_ENTITIES`
  (JSON nome falado -> entity_id). Sem isso, não inventa ação.
- Depois: eWeLink e Smart Life logados no HA puxam os dispositivos
  com os mesmos nomes da Alexa; PPA fica na skill ou ganha relé.
