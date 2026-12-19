# INTEGRATIONS — Inventário Real e Avaliação de Ecossistema

> **Regra de Auditoria:** Este documento separa estritamente o que **já existe no código** do que é **referência externa ainda não auditada/importada**.

---

## 1. Integrações Existentes no Workspace Atual

### 1.1 Sistema de Alarmes Contact ID (Ativo — Lógico / Em Memória)
- **Arquivos:** `lib/alarmStore.ts`, `app/api/alarm/{status,control,contact-id,events,stream,settings}/route.ts`, `context/AlarmContext.tsx`, `components/views/UserViews.tsx` (`AlarmsView`), `components/AlarmCardModal.tsx`.
- **Estado:** Funcional em modo lógico com parser Ademco Contact ID (`ACCT 18 Q EEE GG ZZZ`), catálogo de códigos (`100`–`602`), stream SSE em tempo real e proteção opcional via `ALARM_CONTROL_TOKEN`.
- **Limitações:** Armazenamento em memória (`globalThis`), sem receptor TCP/IP SIA DC-09 nativo ou daemon físico ainda conectado.

### 1.2 Proxy HLS HDDMaster & Streaming ConnectID (Parcialmente Ativo)
- **Arquivos:** `app/api/stream/hls/[camId]/[...path]/route.ts`, `lib/hddService.ts`, `app/api/stream/[cameraId]/route.ts`, `components/VideoPlayer.tsx`, `components/views/UserViews.tsx`.
- **Estado:**
  - O proxy HLS (`/api/stream/hls/...`) faz forward real para `https://hddmaster.com.br` usando `HDDMASTER_TOKEN` no servidor.
  - As 4 câmeras exibidas em `UserDashboard`/`CameraGrid` apontam diretamente para `https://connect-363.servicestream.io:8060/{id}/index.m3u8` e `last.jpg` em lista fixa no frontend (`CONNECTID_CAMERAS`).

### 1.3 API Fulltime / HDDMaster (`lib/fulltimeClient.ts` + `/api/test/fulltime/[...slug]`)
- **Estado:** Implementa cliente HTTP com retry/backoff e fallback automático para dados simulados caso o endpoint externo (`FULLTIME_API_URL`) esteja inacessível ou o token seja de placeholder.

### 1.4 Automação IoT / Broker MQTT (`components/views/AutomationView.tsx`, `/app/api/automation/*`)
- **Estado:** Interface visual pronta (abas Regras, Eventos, Broker MQTT mostrando `wss://mqtt.connectid.click:8084/mqtt`), porém **sem cliente MQTT real** conectado no servidor; regras e eventos residem em arrays em memória com dados iniciais de exemplo.

### 1.5 Rotas Stub / Placeholder
- `/api/cameras`, `/api/recordings`, `/api/meusalarmes`: retornam dados mockados estáticos.
- `/api/meusmonitoramentos`, `/api/minhasrondas`: retornam listas vazias.
- `@google/genai` está instalado em `package.json`, mas **não há nenhuma chamada de IA implementada** no projeto atual.

---

## 2. Integrações Externas a Investigar (Pendentes de Auditoria Técnica)

Nenhuma das integrações abaixo está presente no workspace atual; serão avaliadas formalmente (licença, compatibilidade, segurança, dependências e necessidade real) antes de qualquer adoção:

| Tecnologia / Repositório | Finalidade no FLOREDO | Status no Workspace | Pendência para Avaliação |
|---|---|---|---|
| `https://github.com/icmconnect/icsee-ptz` | Controle PTZ e câmeras ICSee (DVR-IP / Sofia) | **Não presente no workspace** | Solicitar importação ou acesso aos arquivos na Fase 1/7 |
| **Home Assistant** (`home-assistant.io`) | Hub de automação residencial (luzes, tomadas, sensores, clima) | Não integrado | Definir instância alvo ou modo simulador na Fase 6 |
| **Home Assistant SIA / SIA2MQTT / SIA2MQTT4HA** | Recepção real de centrais de alarme via protocolo SIA DC-09 / MQTT | Não integrado | Avaliar se o receptor será integrado ao backend Node ou via bridge `sia2mqtt` |
| **Frigate** (`blakeblackshear/frigate`) | Visão computacional (detecção de pessoas, veículos, animais, gravações) | Não integrado | Avaliar uso via MQTT/HTTP API na Fase 7 |
| **ElevenLabs** (`elevenlabs.io`) | Síntese de voz (TTS) natural para o FLOREDO | Não integrado | Avaliar custo/cota gratuita, cache de áudio e proxy via servidor na Fase 8 |
| **go2rtc / RTSP / DVR-IP** | Transcodificação e baixa latência WebRTC/HLS/RTSP | Não integrado | Avaliar necessidade frente ao proxy HLS já existente |
| **OpenVoiceOS / OpenClaw / OpenJarvis** | Referências de arquitetura de agente/voz/HA | Não presentes | Auditar apenas para referência arquitetural na Fase 1, evitando duplicação de orquestradores |
