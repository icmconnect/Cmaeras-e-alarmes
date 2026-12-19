# DECISIONS — Registro de Decisões Arquiteturais (ADR)

---

## ADR-001 — Preservação do Runtime Principal Next.js App Router
- **Data:** 2026-12-17 (Fase 0)
- **Contexto:** O repositório contém um app Next.js 15 completo na raiz (`app/`, `components/`, `context/`, `lib/`) e um backend Express/Mongoose separado em `/backend/` que não está conectado ao runtime atual.
- **Decisão:** Adotar o projeto Next.js App Router da raiz como base oficial de execução do FLOREDO, mantendo os módulos funcionais existentes (Aba Alarmes Contact ID, proxy HLS, layout ConnectID).
- **Consequência:** Evita duplicação de servidores, mantém compatibilidade com a porta `3000` e reduz complexidade operacional.

## ADR-002 — Execução Estritamente Fásica e Documentação Obrigatória
- **Data:** 2026-12-17 (Fase 0)
- **Contexto:** O projeto possui metas amplas (IA conversacional, memória, alarmes, Home Assistant, MQTT, câmeras PTZ/Frigate, voz ElevenLabs).
- **Decisão:** Executar da FASE 0 à FASE 10 sequencialmente, atualizando `/docs/HANDOFF.md` e documentos correlatos ao final de cada fase.
- **Consequência:** Qualquer IA ou desenvolvedor consegue retomar o trabalho a partir do GitHub sem perda de contexto.

## ADR-003 — Desenvolvimento Sem Dependência de Hardware Físico Imediato
- **Data:** 2026-12-17 (Fase 0)
- **Contexto:** Os equipamentos residenciais ainda não serão conectados diretamente nesta etapa.
- **Decisão:** Desenvolver o núcleo FLOREDO, adaptadores e UI usando dispositivos virtuais/simulados claramente identificados como simulados (`is_simulated: true`), mantendo contratos prontos para conexão real futura.

## ADR-004 — Não Inventar Conteúdo de Repositórios Externos
- **Data:** 2026-12-17 (Fase 0)
- **Contexto:** Repositórios externos (`icmconnect/icsee-ptz`, OpenClaw, OpenVoiceOS, OpenJarvis, Frigate, SIA2MQTT) não estão presentes no workspace local.
- **Decisão:** Registrar como pendentes em `INTEGRATIONS.md` e aguardar código real antes de implementar adaptadores específicos.

## ADR-005 — FLOREDO como Assistente de Voz Principal no Mesmo Runtime Next.js
- **Data:** 2026-12-17 (Fase 0 Incremental)
- **Contexto:** Definição de papel entre painel administrativo existente e o assistente de voz doméstico estilo JARVIS.
- **Decisão:** O **FLOREDO** será o shell/experiência principal rodando dentro do mesmo Next.js App Router na porta `3000`, sem segundo servidor. Painel de Alarmes, Câmeras e Admin permanecem como módulos preservados acessados dentro da camada `FLOREDO CONTROL`.
- **Consequência:** Preserva 100% do investimento já feito e garante coesão entre voz, automações e painel.

## ADR-006 — Fonte Única de Verdade do Estado de Alarme
- **Data:** 2026-12-17 (Fase 0 Incremental)
- **Contexto:** Risco de estados divergentes entre motor Contact ID, futuras camadas de WhatsApp/SIA e mocks antigos (`/api/meusalarmes`, `lib/fulltimeClient.ts`).
- **Decisão:** `lib/alarmStore.ts` (espelhado em `alarm_state` no banco na Fase 2/5) é a **única fonte de verdade** do estado de alarme (`armed`, `partial`, `disarmed`). WhatsApp/Contact ID e SIA entram apenas como adapters de ingestão e canais de notificação.
- **Consequência:** Elimina divergência entre voz, painel e alertas externos.

## ADR-007 — Escolha Oficial de Banco de Dados e Autenticação: PostgreSQL + JWT Próprio (`bcryptjs`)
- **Data:** 2026-12-17 (Fase 1)
- **Contexto:** Necessidade de escolher entre PostgreSQL + JWT próprio (`bcryptjs`) vs Firebase/Firestore + Firebase Auth para suportar RBAC, memória de longo prazo, audit log e operação essencial offline.
- **Decisão:** Adotar **PostgreSQL** (`DATABASE_URL`, compatível com Cloud SQL em nuvem e PostgreSQL local em mini-PC/Docker offline) com autenticação **JWT em cookie `HttpOnly` + hash `bcryptjs`**.
- **Justificativa:**
  1. Garante funcionamento local completo sem internet (requisito central de um substituto doméstico da Alexa).
  2. Permite schema relacional forte com integridade referencial para `users`, `devices`, `alarm_events`, `floredo_memory` e `floredo_actions_log`.
  3. Reaproveita diretamente as regras de segurança e bloqueio de tentativas do modelo `User.js` legado, sem vendor lock-in.
- **Consequência:** Na Fase 2 será configurada a camada SQL (`pg`/ORM), migrations e remoção do `AuthContext.tsx` simulado.

## ADR-008 — Estratégia Híbrida de Voz (`FLOREDO VOICE`)
- **Data:** 2026-12-17 (Fase 1)
- **Contexto:** O FLOREDO precisa responder com voz natural (ElevenLabs), reconhecer fala sem custo excessivo e manter comandos críticos operacionais offline.
- **Decisão:**
  - **Wake word local:** `openWakeWord` no dispositivo cliente (ou Push-to-Talk no navegador), sem streaming contínuo de áudio para nuvem.
  - **STT híbrido:** interface unificada priorizando Whisper local (`faster-whisper`/`whisper.cpp`) com fallback configurável.
  - **TTS híbrido:** **ElevenLabs** via proxy server-side (com cache de áudio para frases comuns) e fallback **Piper TTS** local / Web Speech offline.
- **Consequência:** Baixo custo operacional, privacidade de microfone e resiliência offline.

## ADR-009 — Política Formal de Confirmação Humana e Idempotência
- **Data:** 2026-12-17 (Fase 1)
- **Contexto:** Risco de comandos acidentais, replay de rede ou interpretação ambígua de voz armarem/desarmarem alarmes ou abrirem portões/fechaduras.
- **Decisão:**
  1. Toda ação sensível (`arm`, `partial`, `disarm`, `unlock_door`, `open_gate`, rotinas críticas) exige confirmação explícita em 2 etapas via `confirmationChallenge` (expiração `60s`, segunda confirmação clara/PIN) e cabeçalho/campo `Idempotency-Key` único.
  2. Comandos de voz com confiança STT `< 0.85` ou ambíguos são bloqueados antes da execução.
  3. Toda tentativa (confirmada, negada ou expirada) é gravada em `floredo_actions_log`.
- **Consequência:** Impede acionamentos indevidos por voz ambígua ou requisições duplicadas.

## ADR-010 — Estratégia de Migração e Aposentadoria do `/backend/` Legado
- **Data:** 2026-12-17 (Fase 1)
- **Contexto:** O diretório `/backend/` (Express + Mongoose) permanece desconectado do app Next.js em execução.
- **Decisão:** Aproveitar na Fase 2 as regras de domínio de `User.js` e `auth.controller.js` (hash `bcrypt`, bloqueio após 5 falhas, permissões granulares e Master Admin) dentro das API Routes Next.js com PostgreSQL, descartando o servidor Express paralelo, Mongoose e o fallback inseguro `'connectid_secret_default_key'`. Após validação na Fase 2, arquivar/remover `/backend/`.
- **Consequência:** Consolida toda a aplicação em um único backend mantível e seguro.
