# SECURITY — Auditoria de Segurança Atual e Política Oficial do FLOREDO

> **Atualização:** `FASE 1 — ARQUITETURA` (`ADR-007`, `ADR-009`, `ADR-010`)

---

## 1. Achados da Auditoria de Baseline (A Corrigir na FASE 2)

1. **Autenticação Simulada no Frontend (`context/AuthContext.tsx`):** Aceita login sem senha real e armazena objeto com `isMasterAdmin` em `localStorage`. Será substituída por JWT em cookie `HttpOnly` + hash `bcryptjs` validado no servidor (`ADR-007`).
2. **Rotas `app/api/*` Sem RBAC de Usuário:** Endpoints administrativos e de automação ainda não verificam sessão autenticada no servidor. Apenas `/api/alarm/{control,events,contact-id,stream}` validam `ALARM_CONTROL_TOKEN` (e ficam abertos quando a variável está vazia).
3. **Fallbacks Hardcoded:**
   - `backend/src/controllers/auth.controller.js`: `JWT_SECRET || 'connectid_secret_default_key'`.
   - `lib/fulltimeClient.ts` e `components/views/AdminViews.tsx`: token de exemplo literal `793XXXbb-...`.
   - Ambos serão removidos na Fase 2.
4. **Persistência Volátil e Falta de Idempotência:** Sem banco persistente nem tabela de auditoria/idempotência em execução hoje.

---

## 2. Política Formal de Segurança do FLOREDO (`ADR-009`)

### 2.1 Confirmação Humana Obrigatória
Ações que alteram segurança física ou acesso exigem confirmação explícita em 2 etapas (`confirmationChallenge` válido por `60s`):
- Armar / Armar Parcial / Desarmar alarme (`SECURITY`)
- Destravar fechadura / Abrir portão (`HOME`)
- Executar rotinas críticas (`EVENTS`)

### 2.2 Anti-Ambiguidade em Comandos de Voz
- Transcrições STT com confiança `< 0.85`, ruído de fundo ou referência ambígua de cômodo/partição **nunca** executam ações sensíveis.
- Confirmação por voz para `disarm`, `unlock_door` ou `open_gate` exige segunda frase explícita + verificação de PIN (`users.pin_hash`) ou confirmação no painel.

### 2.3 Idempotência e Auditoria
- Comandos críticos exigem `Idempotency-Key` único (janela de deduplicação de 5 minutos em `floredo_actions_log.idempotency_key`).
- Todas as solicitações (permitidas, negadas, expiradas ou com erro) são registradas em `floredo_actions_log` com ator, canal, método de confirmação e resultado.

### 2.4 Proteção de Segredos
- Credenciais externas (`GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `HDDMASTER_TOKEN`, `FULLTIME_TOKEN`, `HOME_ASSISTANT_TOKEN`, `MQTT`, `WHATSAPP`) residem apenas no servidor ou cifradas com AES-256-GCM em `integrations.encrypted_secrets`.
- Nunca enviar segredos ao cliente nem salvar tokens em `localStorage`.
