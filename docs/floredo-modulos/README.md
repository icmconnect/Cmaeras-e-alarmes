# FLOREDO — Módulos OpenClaw + Home Assistant + Frigate + icsee-ptz

Adição **aditiva**: nenhum arquivo existente foi alterado. Este pacote encaixa
as tecnologias dos repositórios do Gustavo nas fases já definidas em
`docs/ROADMAP.md`, sem quebrar a estrutura atual (Next.js, alarmes Contact ID,
proxy HLS).

## Mapa módulo → fase

| Módulo | Papel no FLOREDO | Fase | Repositório de origem |
|---|---|---|---|
| **OpenClaw** | Cérebro/agente: conversa, memória, ferramentas, canais (web/WhatsApp) rodando no PC/servidor de casa | 4 (CORE) + 8 (VOICE) | `icmconnect/openclaw` |
| **OpenClawHomeAssistant + Integration** | Ponte OpenClaw ↔ Home Assistant: agente de voz do Assist, card de chat, automações | 6 (HOME) | `icmconnect/OpenClawHomeAssistant`, `icmconnect/OpenClawHomeAssistantIntegration` |
| **Home Assistant** | Hub da casa: luzes, tomadas, sensores, clima, rotinas locais offline | 6 (HOME) | upstream `home-assistant/core` |
| **Frigate (CamerasIA)** | Olhos: detecção pessoa/carro/animal em tempo real, gravação 24/7, eventos via MQTT | 7 (VISION) | `icmconnect/CamerasIA` (fork Frigate) |
| **icsee-ptz** | Câmeras ICSee/XMEye: vídeo ao vivo, PTZ, alarme de movimento, alto-falante da câmera | 7 (VISION) | `icmconnect/icsee-ptz` |
| **Mosquitto (MQTT)** | Barramento de eventos Frigate → FLOREDO/Home Assistant | 6/7 | upstream `eclipse-mosquitto` |

Fora desta adição (avaliados, não adotados agora): `camerasIAA` (Viseron,
duplica o Frigate), `ovos-core` (wake word local — candidato à Fase 8),
`OpenJarvis` (pesquisa), `ECC-Connect-` (ferramenta de programador).

## Como as peças conversam

```
Gustavo (voz/web/WhatsApp)
        │
   OpenClaw ──────────────► FLOREDO CORE (este repo, Fase 4)
        │                            │
        ▼                            ▼
 Home Assistant ◄── MQTT ── Frigate (eventos de câmera)
        ▲                            ▲
        └── dispositivos      icsee-ptz / RTSP (câmeras)
```

- **Um cobre o outro:** OpenClaw roda no PC/servidor de casa e também é
  acessível pela web; se um canal cai, o outro continua.
- **Eventos, não polling:** Frigate publica detecções no MQTT; FLOREDO e
  Home Assistant reagem (ex.: pessoa no portão → aviso + luz).
- **PTZ sob comando:** icsee-ptz fica como bridge na rede local; o FLOREDO
  pede movimento/áudio por API interna, nunca expondo a câmera à internet.

## O que entrou neste PR

- `lib/floredo/modules.ts` — registro tipado dos módulos (id, fase, papel,
  variáveis de ambiente esperadas). Sem efeito colateral e ainda **não
  importado** por nenhuma tela: ligar é passo das Fases 4/6/7.
- `infra/floredo/docker-compose.floredo.yml` — overlay opcional (perfis
  `home`, `vision`, `bus`) com Home Assistant, Frigate e Mosquitto.
  Não substitui o `docker-compose.yml` atual.
- `infra/floredo/frigate/config.yml.example` — config mínima do Frigate
  (MQTT + 1 câmera de exemplo; trocar URL/credenciais localmente).
- `infra/floredo/mosquitto/mosquitto.conf.example` — broker local com
  autenticação obrigatória fora do exemplo.
- `infra/floredo/.env.floredo.example` — nomes das variáveis, **sem valores**.

OpenClaw e icsee-ptz **não** ganharam container aqui: são instalados a partir
dos repositórios próprios do Gustavo (evita imagem não oficial e credencial
embutida). O FLOREDO fala com eles por URL/token definidos no ambiente.

## Segurança (obrigatório antes de ligar)

1. OpenClaw guarda credenciais no hardware de casa: instalar só do repo
   oficial, isolar a rede, nunca expor a porta direto à internet.
2. Token do Home Assistant e senhas de câmera só no servidor (`.env` local,
   fora do Git). Nada de segredo em `NEXT_PUBLIC_*`.
3. Frigate/icsee-ptz só na LAN/VPN; acesso externo via FLOREDO autenticado.
4. Ações físicas (abrir portão, desarmar alarme) seguem a política já
   definida: confirmação humana explícita + idempotência (Fase 1).
5. Pendência já registrada na Fase 2: remover segredos hardcoded existentes
   antes de qualquer deploy com estes módulos.

## Próximos passos por fase

- **Fase 4:** FLOREDO CORE chama OpenClaw (URL/token do ambiente) como
  provedor de agente, com fallback local já previsto no roadmap.
- **Fase 6:** subir perfil `home`, conectar Home Assistant via token
  server-side, importar OpenClawHomeAssistant como integração.
- **Fase 7:** subir perfis `bus` + `vision`, apontar Frigate para os
  streams RTSP/icsee-ptz, consumir eventos MQTT no painel de câmeras.
- **Fase 8:** wake word "Floredo" (openWakeWord/ovos-core) + voz pelo
  Assist do Home Assistant com OpenClaw atrás.
