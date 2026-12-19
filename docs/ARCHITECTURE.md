# ARCHITECTURE — Plataforma FLOREDO (FASE 1 — Arquitetura e Contratos)

> **Status:** `FASE 1 — ARQUITETURA` (**Concluída — aguardando aprovação explícita para iniciar FASE 2 — FUNDAÇÃO**)  
> **Data:** 2026-12-17  
> **Repositório Base:** `Cmaeras-e-alarmes` (`ADR-001` a `ADR-010`)

---

## 1. Visão Geral e Princípios Invioláveis

1. **Runtime Único (`ADR-005`):** O **FLOREDO** é o assistente de voz doméstico principal (substituto funcional da Alexa) rodando dentro do mesmo **Next.js 15 App Router** na porta `3000`, sem criar segundo servidor. O painel visual Connectid Cam Nuvem passa a compor a camada **FLOREDO CONTROL**.
2. **Fonte Única de Alarme (`ADR-006`):** `lib/alarmStore.ts` + `/api/alarm/*` (com espelho persistente em `alarm_state` na Fase 2/5) permanecem como fonte única oficial do estado de alarme (`armed`, `partial`, `disarmed`).
3. **Sem Alteração de Código na Fase 1:** Este documento define arquitetura, schemas, contratos e fluxos antes da implementação na FASE 2+.

---

## 2. Diagrama de Módulos FLOREDO

```mermaid
flowchart TB
    User["Morador / Admin (Voz, Microfone, Browser, Mobile)"]

    subgraph Edge["Dispositivo Local / Browser"]
        Wake["Wake Word Local (openWakeWord / Push-to-Talk)"]
        Mic["Captura de Áudio / Web Audio"]
        Spk["Reprodução TTS (Áudio / Web Speech)"]
    end

    subgraph NextJS["Monolito Next.js App Router (Porta 3000)"]
        CONTROL["FLOREDO CONTROL\n(UI Conversa + Painel ConnectID + Admin + Audit)"]
        VOICE["FLOREDO VOICE\n(/api/floredo/voice/* · STT / ElevenLabs / Fallback Piper)"]
        CORE["FLOREDO CORE\n(Orquestrador, Personalidade, LLM Router, Memória, Confirmação Humana)"]
        EVENTS["FLOREDO EVENTS\n(Barramento Único + SSE + Regras Locais Offline)"]
        SECURITY["FLOREDO SECURITY\n(Adapter Contact ID / WhatsApp / SIA)"]
        VISION["FLOREDO VISION\n(Câmeras HLS + ICSee PTZ + Frigate)"]
        HOME["FLOREDO HOME\n(Home Assistant + MQTT + Dispositivos Virtuais)"]

        AlarmStore["lib/alarmStore.ts + /api/alarm/*\n(Fonte Única de Verdade)"]
        HLSProxy["/api/stream/hls/[camId]/[...path]\n(Proxy Reverso Preservado)"]
        DB[("PostgreSQL\n(Estado, Memória, RBAC, Audit Log)")]
    end

    ExternalAI["Provedores IA (Gemini Server-Side / Local LLM)"]
    ExternalVoice["ElevenLabs TTS / Whisper"]
    ExternalHome["Home Assistant / Broker MQTT / Frigate / Central Alarme / WhatsApp"]

    User --> Wake --> Mic --> VOICE
    User --> CONTROL
    CONTROL --> CORE
    CONTROL --> SECURITY
    CONTROL --> VISION
    CONTROL --> HOME
    CONTROL --> EVENTS

    VOICE <--> CORE
    VOICE --> Spk
    VOICE <--> ExternalVoice

    CORE <--> ExternalAI
    CORE <--> DB
    CORE -->|"Comandos Sensíveis (com Idempotency-Key + Confirmação)"| SECURITY
    CORE --> HOME
    CORE --> VISION

    SECURITY <--> AlarmStore
    SECURITY -->|"Skill Nativa WhatsApp/Alertas"| ExternalHome
    VISION --> HLSProxy
    VISION <--> ExternalHome
    HOME <--> ExternalHome

    SECURITY -->|"Eventos CID / Disparo"| EVENTS
    VISION -->|"Movimento / Pessoa / Frigate"| EVENTS
    HOME -->|"Estado Sensores / MQTT"| EVENTS
    EVENTS -->|"Notificações SSE / Voz Proativa"| CONTROL
    EVENTS -->|"Registra Histórico"| DB
```

### Fluxo entre os 7 Módulos
- **VOICE → CORE → VOICE:** O dispositivo captura áudio após wake word (ou botão), envia ao endpoint STT (`/api/floredo/voice/transcribe`), o `CORE` interpreta intenção com contexto/memória, executa ou solicita confirmação e retorna texto/áudio via `/api/floredo/voice/tts`.
- **CORE → SECURITY → `lib/alarmStore.ts`:** Consultas de status são diretas; comandos (`arm`, `partial`, `disarm`) passam obrigatoriamente pela política de confirmação humana e idempotência antes de chamar `applyLogicalAlarmCommand()` em `lib/alarmStore.ts`.
- **CORE → VISION → Proxy HLS:** Consultas de câmera listam feeds ativos e utilizam o proxy existente (`/api/stream/hls/...`) sem expor `HDDMASTER_TOKEN`; futuras análises visuais usam Frigate/LLM multimodal no servidor.
- **SECURITY / VISION / HOME → EVENTS:** Todos publicam eventos normalizados no barramento único `FLOREDO EVENTS`, que dispara regras locais (mesmo offline), persiste logs e envia atualizações via SSE para o `CONTROL` e anúncios proativos para o `VOICE`.
- **CONTROL:** Consome APIs autenticadas do `CORE`, `SECURITY`, `VISION`, `HOME` e `EVENTS` respeitando RBAC por usuário.

---

## 3. Escolha Oficial de Banco de Dados e Autenticação (`ADR-007`)

| Critério | PostgreSQL + JWT próprio (`bcryptjs` + HTTP-only Cookie) | Firebase/Firestore + Firebase Auth |
|---|---|---|
| **Custo** | Tier gratuito/baixo custo em Cloud SQL ou Docker local gratuito (R$ 0 em edge) | Gratuito até cota Spark; escala por leitura/escrita |
| **Operação Offline (Casa sem Internet)** | **Total** — roda localmente em Docker/mini-PC com mesmo schema SQL | Limitada — depende de conectividade nuvem para Auth e Firestore |
| **Compatibilidade Next.js App Router** | Excelente via driver SQL/ORM (`pg` ou `drizzle-orm`) em API Routes Node.js | Boa via Admin SDK + Client SDK |
| **RBAC e Migração do `/backend/`** | **Reaproveita diretamente** modelo relacional, hash `bcrypt`, bloqueio de tentativas e permissões de `User.js` | Exige reescrita para Custom Claims + Firestore Rules |
| **Memória Longo Prazo + Audit Log** | Consultas indexadas, `JSONB` para metadados, `pgvector` opcional futuro, integridade referencial | Exige índices compostos e desnormalização para auditoria |

**Decisão Oficial (`ADR-007`):** **PostgreSQL + JWT próprio (`bcryptjs` + cookies `HttpOnly; SameSite=Lax`)**, utilizando ORM tipado (`drizzle-orm` + `postgres` ou `pg`) conectado via `DATABASE_URL` na FASE 2.

---

## 4. Schema de Dados Oficial do FLOREDO (PostgreSQL)

### 4.1 `users`
- `id` (`UUID`, PK)
- `name` (`VARCHAR(120)`, NOT NULL)
- `email` (`VARCHAR(180)`, UNIQUE, NOT NULL)
- `password_hash` (`TEXT`, NOT NULL)
- `role` (`VARCHAR(20)` — `'admin' | 'operator' | 'resident' | 'viewer'`, NOT NULL)
- `is_master_admin` (`BOOLEAN`, DEFAULT `false`)
- `permissions` (`JSONB`, NOT NULL — `{ viewLive, viewRecordings, controlAlarm, controlHome, manageCameras, manageUsers, manageAlarms, manageVoice, viewAudit }`)
- `pin_hash` (`TEXT`, NULL — PIN numérico para confirmação de ações críticas por voz/painel)
- `active` (`BOOLEAN`, DEFAULT `true`)
- `login_attempts` (`INTEGER`, DEFAULT `0`)
- `locked_until` (`TIMESTAMPTZ`, NULL)
- `last_login_at` (`TIMESTAMPTZ`, NULL)
- `created_at` / `updated_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_users_email` (`email`), `idx_users_role` (`role`).

### 4.2 `devices`
- `id` (`UUID`, PK)
- `external_id` (`VARCHAR(120)`, NOT NULL — ex.: `cam-001`, `light.sala`, `zone-001`)
- `name` (`VARCHAR(120)`, NOT NULL)
- `domain` (`VARCHAR(30)` — `'camera' | 'alarm_zone' | 'light' | 'switch' | 'climate' | 'cover' | 'lock' | 'sensor'`)
- `provider` (`VARCHAR(40)` — `'connectid_hls' | 'hddmaster' | 'contact_id' | 'home_assistant' | 'mqtt' | 'icsee_ptz' | 'virtual'`)
- `room` (`VARCHAR(80)`, NULL)
- `is_simulated` (`BOOLEAN`, DEFAULT `false`, NOT NULL)
- `is_sensitive` (`BOOLEAN`, DEFAULT `false`, NOT NULL — ex.: `lock`, `gate`, `alarm_zone`)
- `capabilities` (`JSONB`, DEFAULT `'[]'`)
- `state` (`JSONB`, DEFAULT `'{}'`)
- `last_seen_at` (`TIMESTAMPTZ`, NULL)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_devices_domain_provider` (`domain`, `provider`), `UNIQUE(provider, external_id)`.

### 4.3 `alarm_state` (Espelho Persistente de `lib/alarmStore.ts`)
- `partition_id` (`VARCHAR(8)`, PK — ex.: `'01'`)
- `status` (`VARCHAR(16)` — `'armed' | 'disarmed' | 'partial'`, NOT NULL)
- `zone_summary` (`VARCHAR(160)`, NOT NULL)
- `last_user` (`VARCHAR(120)`, NOT NULL)
- `last_contact_id_code` (`VARCHAR(8)`, NULL)
- `logical_only` (`BOOLEAN`, DEFAULT `true`, NOT NULL)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL)

### 4.4 `alarm_events`
- `id` (`UUID`, PK)
- `partition_id` (`VARCHAR(8)`, FK lógica -> `alarm_state.partition_id`)
- `source` (`VARCHAR(24)` — `'contact-id' | 'panel-command' | 'floredo-voice' | 'sia' | 'system'`)
- `action` (`VARCHAR(24)` — `'arm' | 'disarm' | 'partial' | 'alert' | 'status'`)
- `severity` (`VARCHAR(16)` — `'info' | 'warning' | 'critical'`)
- `title` (`VARCHAR(160)`, NOT NULL)
- `message` (`TEXT`, NOT NULL)
- `actor` (`VARCHAR(120)`, NOT NULL)
- `zone` (`VARCHAR(120)`, NOT NULL)
- `cid_raw` (`VARCHAR(64)`, NULL)
- `cid_account` (`VARCHAR(16)`, NULL)
- `cid_qualifier` (`CHAR(1)`, NULL)
- `cid_code` (`VARCHAR(8)`, NULL)
- `cid_zone_or_user` (`VARCHAR(16)`, NULL)
- `occurred_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_alarm_events_occurred` (`occurred_at DESC`), `idx_alarm_events_cid` (`cid_code`, `occurred_at DESC`).

### 4.5 `floredo_conversations`
- `id` (`UUID`, PK)
- `user_id` (`UUID`, FK -> `users.id` ON DELETE CASCADE)
- `channel` (`VARCHAR(20)` — `'voice' | 'text' | 'panel'`)
- `role` (`VARCHAR(16)` — `'user' | 'assistant' | 'system'`)
- `content` (`TEXT`, NOT NULL)
- `intent` (`VARCHAR(64)`, NULL)
- `metadata` (`JSONB`, DEFAULT `'{}'`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_conv_user_created` (`user_id`, `created_at DESC`).

### 4.6 `floredo_memory`
- `id` (`UUID`, PK)
- `user_id` (`UUID`, FK -> `users.id` ON DELETE SET NULL, NULL — NULL = memória global da casa)
- `category` (`VARCHAR(32)` — `'preference' | 'routine' | 'fact' | 'device_alias' | 'security_note'`)
- `memory_key` (`VARCHAR(120)`, NOT NULL)
- `content` (`TEXT`, NOT NULL)
- `confidence` (`NUMERIC(3,2)`, DEFAULT `1.00`)
- `source_conversation_id` (`UUID`, FK -> `floredo_conversations.id` ON DELETE SET NULL, NULL)
- `last_accessed_at` (`TIMESTAMPTZ`, NOT NULL)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_memory_category_key` (`category`, `memory_key`), `idx_memory_user` (`user_id`).

### 4.7 `floredo_actions_log` (Audit Log Imutável)
- `id` (`UUID`, PK)
- `user_id` (`UUID`, FK -> `users.id` ON DELETE SET NULL, NULL)
- `actor_label` (`VARCHAR(120)`, NOT NULL)
- `channel` (`VARCHAR(24)` — `'voice' | 'panel' | 'automation' | 'contact_id' | 'api'`)
- `module` (`VARCHAR(24)` — `'SECURITY' | 'HOME' | 'VISION' | 'VOICE' | 'CONTROL'`)
- `action` (`VARCHAR(80)`, NOT NULL)
- `target` (`VARCHAR(160)`, NOT NULL)
- `idempotency_key` (`VARCHAR(128)`, UNIQUE, NULL)
- `requires_confirmation` (`BOOLEAN`, DEFAULT `false`)
- `confirmation_status` (`VARCHAR(24)` — `'not_required' | 'pending' | 'confirmed' | 'rejected' | 'expired'`)
- `confirmation_method` (`VARCHAR(24)` — `'pin' | 'ui_button' | 'second_voice' | 'none'`)
- `result_status` (`VARCHAR(24)` — `'success' | 'denied' | 'error'`)
- `details` (`JSONB`, DEFAULT `'{}'`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_actions_created` (`created_at DESC`), `idx_actions_idempotency` (`idempotency_key`).

### 4.8 `automation_rules`
- `id` (`UUID`, PK)
- `name` (`VARCHAR(140)`, NOT NULL)
- `description` (`TEXT`, DEFAULT `''`)
- `enabled` (`BOOLEAN`, DEFAULT `true`)
- `runs_offline` (`BOOLEAN`, DEFAULT `true`)
- `trigger_spec` (`JSONB`, NOT NULL)
- `conditions_spec` (`JSONB`, DEFAULT `'[]'`)
- `actions_spec` (`JSONB`, NOT NULL)
- `trigger_count` (`INTEGER`, DEFAULT `0`)
- `last_triggered_at` (`TIMESTAMPTZ`, NULL)
- `created_by` (`UUID`, FK -> `users.id` ON DELETE SET NULL, NULL)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)

### 4.9 `notifications`
- `id` (`UUID`, PK)
- `event_source` (`VARCHAR(40)`, NOT NULL)
- `channel` (`VARCHAR(24)` — `'panel' | 'voice_announce' | 'whatsapp'`)
- `recipient` (`VARCHAR(120)`, NOT NULL)
- `severity` (`VARCHAR(16)` — `'info' | 'warning' | 'critical'`)
- `title` (`VARCHAR(160)`, NOT NULL)
- `body` (`TEXT`, NOT NULL)
- `delivery_status` (`VARCHAR(24)` — `'queued' | 'sent' | 'failed' | 'read'`)
- `external_ref` (`VARCHAR(128)`, NULL)
- `created_at` (`TIMESTAMPTZ`, NOT NULL)
- **Índices:** `idx_notif_status_created` (`delivery_status`, `created_at DESC`).

### 4.10 `integrations`
- `id` (`UUID`, PK)
- `provider` (`VARCHAR(40)`, UNIQUE, NOT NULL — `'home_assistant' | 'mqtt' | 'elevenlabs' | 'frigate' | 'whatsapp' | 'icsee_ptz' | 'hddmaster' | 'fulltime'`)
- `enabled` (`BOOLEAN`, DEFAULT `false`)
- `endpoint_url` (`TEXT`, NULL)
- `encrypted_secrets` (`TEXT`, NULL — cifrado com AES-256-GCM via `INTEGRATIONS_MASTER_KEY` no servidor)
- `config` (`JSONB`, DEFAULT `'{}'`)
- `health_status` (`VARCHAR(24)` — `'unconfigured' | 'online' | 'degraded' | 'offline'`)
- `last_checked_at` (`TIMESTAMPTZ`, NULL)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL)

---

## 5. Contratos de API e Eventos Entre Módulos

> **Regra Geral:** Todas as rotas `/api/floredo/*` exigem sessão autenticada via cookie `HttpOnly` (ou token de serviço autorizado), retornam JSON padronizado `{ success, data?, error? }` e códigos HTTP `200/201/202/400/401/403/409/422/503`.

### 5.1 `FLOREDO CORE ↔ VOICE`
- `POST /api/floredo/voice/transcribe` (Auth: usuário autenticado)
  - **In:** `multipart/form-data` (`audio`: WebM/WAV/PCM, `deviceId`, `wakeWordScore?`)
  - **Out (`200`):** `{ success: true, data: { transcript, language, confidence, sttProvider } }`
  - **Erros:** `400` áudio inválido, `422` baixa confiança/ruído, `503` STT indisponível.
- `POST /api/floredo/core/interact` (Auth: usuário autenticado)
  - **In:** `{ message, channel: 'voice' | 'text', conversationId?, idempotencyKey? }`
  - **Out (`200`):** `{ success: true, data: { replyText, intent, requiresConfirmation: boolean, confirmationChallenge?: { challengeId, actionSummary, expiresAt, method }, executedActions: [] } }`
- `POST /api/floredo/voice/tts` (Auth: usuário autenticado)
  - **In:** `{ text, voiceId?, urgent?: boolean }`
  - **Out (`200`):** Stream `audio/mpeg` ou `{ audioUrl, provider: 'elevenlabs' | 'piper' | 'browser' }`.

### 5.2 `FLOREDO CORE ↔ SECURITY`
- `GET /api/alarm/status` & `GET /api/alarm/events` *(preservados)*
- `POST /api/floredo/security/command` (Auth: `controlAlarm` RBAC + `Idempotency-Key` + `confirmationToken` quando sensível)
  - **In:** `{ action: 'arm' | 'partial' | 'disarm', partition, zone, confirmationChallengeId?, pin? }`
  - **Out (`200`):** `{ success: true, data: { state, event, auditId } }`
  - **Erros:** `403` sem permissão/confirmação pendente, `409` idempotência duplicada.
- `POST /api/alarm/contact-id` *(preservado como ingestão única; na Fase 5 acoplado ao adaptador WhatsApp/persistência).*

### 5.3 `FLOREDO CORE ↔ HOME`
- `GET /api/floredo/home/devices` (Auth: usuário autenticado) → Lista dispositivos reais (HA/MQTT) e simulados (`isSimulated: true`).
- `POST /api/floredo/home/execute` (Auth: `controlHome` RBAC + `Idempotency-Key`; exige confirmação se `device.isSensitive === true`)
  - **In:** `{ deviceId, command: 'turn_on' | 'turn_off' | 'set_temp' | 'unlock' | 'open_gate', params?, confirmationChallengeId?, pin? }`
  - **Out (`200`):** `{ success: true, data: { device, executedAt, simulated } }`

### 5.4 `FLOREDO CORE ↔ VISION`
- `GET /api/floredo/vision/cameras` (Auth: `viewLive` RBAC) → Retorna câmeras com URL limpa via proxy `/api/stream/hls/...` (nunca expõe `HDDMASTER_TOKEN`).
- `POST /api/floredo/vision/analyze` (Auth: `viewLive` RBAC)
  - **In:** `{ cameraId, prompt?, source: 'snapshot' | 'frigate_event' }`
  - **Out (`200`):** `{ success: true, data: { summary, objectsDetected: [], timestamp, simulated } }`
- *(Pendente para Fase 7)*: `POST /api/floredo/vision/ptz` após auditoria do repositório `icsee-ptz`.

### 5.5 `FLOREDO EVENTS ← Todos os Módulos`
- `GET /api/floredo/events/stream` (SSE autenticado) → Emite `event: security | vision | home | voice | rule_triggered` em tempo real.
- `POST /api/floredo/events/ingest` (Interno/Webhook com assinatura) → Normaliza eventos de Contact ID, MQTT, Home Assistant e Frigate em formato único `{ id, module, type, severity, deviceId, payload, occurredAt }`.

### 5.6 `FLOREDO CONTROL ↔ Todos`
- Consome `/api/floredo/core/interact`, `/api/floredo/home/*`, `/api/floredo/vision/*`, `/api/floredo/events/stream`, `/api/alarm/*` e rotas admin `/api/floredo/control/{users,integrations,audit,health}` (exclusivas `admin`).

---

## 6. Política Formal de Confirmação Humana e Idempotência (`ADR-009`)

1. **Ações Sensíveis (Confirmação Obrigatória):**
   - `security.arm_total`, `security.arm_partial`, `security.disarm`
   - `home.unlock_door`, `home.open_gate`
   - `automation.execute_critical_routine`
2. **Fluxo de Confirmação em 2 Etapas:**
   - **Etapa 1:** Ao detectar intenção sensível, `FLOREDO CORE` **não executa**; cria um `confirmationChallenge` válido por `60s` (`pending` em `floredo_actions_log`) e responde pedindo confirmação explícita.
   - **Etapa 2:**
     - Via **Painel:** usuário clica em *Confirmar* (+ PIN quando `desarmar`, `abrir fechadura/portão`).
     - Via **Voz:** exige segunda fala explícita contendo verbo de confirmação e código/PIN configurado (nunca aceita "sim/ok" genérico se houver baixa confiança de transcrição STT `< 0.85` ou ruído ambíguo).
3. **Anti-Ambiguidade de Voz:** Se o score STT `< 0.85` ou houver ambiguidade entre partições/fechaduras, o FLOREDO recusa execução direta e solicita repetição clara ou confirmação no painel.
4. **Idempotência:** Comandos críticos exigem cabeçalho/campo `Idempotency-Key` (TTL 5 minutos em cache/tabela `floredo_actions_log.idempotency_key`), bloqueando execução dupla por clique repetido, retry de rede ou eco de áudio.

---

## 7. Estratégia de Voz (`FLOREDO VOICE` — `ADR-008`)

- **Wake Word (Local no Dispositivo):** `openWakeWord` (gratuito, open-source, roda localmente sem enviar áudio contínuo à nuvem) em cliente dedicado/Raspberry/desktop; no navegador (`CONTROL`), modo Push-to-Talk ou detecção local via Web Audio/VAD opcional.
- **STT (Fala → Texto):** Arquitetura híbrida com interface única `SttAdapter`:
  - Primário local/privado: servidor **Whisper (`whisper.cpp` / `faster-whisper`)** na rede local para manter funcionamento offline.
  - Fallback em nuvem/browser: API configurável no servidor (ou Web Speech API em testes sem microfone dedicado).
- **TTS (Texto → Fala):**
  - Primário: **ElevenLabs API** via proxy server-side (`/api/floredo/voice/tts`) com cache em disco/memória para frases recorrentes (economia de cota).
  - Fallback local/offline: **Piper TTS** local (ou `speechSynthesis` no navegador quando em cliente web).
- **Transporte de Áudio:** Captura no dispositivo/browser -> envio de trecho pós-wake-word via REST `POST /api/floredo/voice/transcribe` (e WebSocket opcional na Fase 8 para streaming duplex de baixa latência).
- **Modo Offline (Sem Internet):** Wake word local + STT local (Whisper) + intents determinísticos locais (`arm/disarm` com PIN, luzes/tomadas Home Assistant/MQTT locais, leitura de status Contact ID) + Piper TTS continuam operando sem depender de Gemini/ElevenLabs.

---

## 8. Estratégia de Migração do `/backend/` Legado (`ADR-010`)

- **O que é Aproveitado para o Next.js (Fase 2):**
  - Modelo de usuário e regras de segurança de `backend/src/models/User.js`: hash `bcryptjs`, limite de 5 tentativas com bloqueio de 30 minutos, permissões granulares e regra de Master Admin.
  - Padrões de validação e scripts de diagnóstico Fulltime (`backend/src/services/fulltime.service.js`) como referência para rotas Next.js.
- **O que é Descartado:**
  - Servidor Express autônomo (`backend/src/server.js`), dependência de Mongoose/MongoDB, `frontend/Dockerfile` legado e o fallback inseguro `'connectid_secret_default_key'`.
- **Substituição do `AuthContext.tsx`:** Na Fase 2, `AuthContext.tsx` passa a consultar `GET /api/auth/me`, `POST /api/auth/login` e `POST /api/auth/logout` com sessão em cookie `HttpOnly`, removendo a persistência de perfil privilegiado em `localStorage` e o seletor rápido sem senha em produção.
- **Arquivamento:** Após validar todas as rotas migradas na Fase 2, mover `/backend/` para histórico de referência ou removê-lo em commit dedicado mediante aprovação.

---

## 9. Estratégia Contact ID / WhatsApp (Rota B — Skill Nativa)

Como não foram fornecidos arquivos externos da camada Contact ID/WhatsApp na FASE 0:
- A integração **Contact ID + WhatsApp** será implementada na **FASE 5** como **skill nativa dentro de `FLOREDO SECURITY`**, conectada diretamente a `lib/alarmStore.ts` + `alarm_events`/`alarm_state` (`ADR-006`).
- O canal WhatsApp funcionará via adapter desacoplado (`WhatsAppNotificationAdapter` enviando alertas críticos/armes e opcionalmente respondendo consultas de status autenticadas), sem jamais manter estado próprio de alarme.

---

## 10. Situação do Build (`next build`)

- Verificado via `compile_applet`: **compilação bem-sucedida**.
- A falha observada anteriormente no `bun run build` (`ENOENT: .next/routes-manifest.json` / `Cannot find module for page: /_not-found`) decorreu de execução concorrente de `next build` na mesma pasta `.next/` usada pelo `next dev`.
- **Ação na Fase 2:** Padronizar script de verificação limpa (ou `distDir` separado quando aplicável em validação) e validar `npm run build` + `npm run lint` após introduzir a camada de banco/auth.
