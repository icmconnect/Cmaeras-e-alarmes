# HANDOFF — Memória Técnica e Continuidade do Projeto FLOREDO

## 1. Nome e Objetivo do Projeto
- **Nome:** FLOREDO (evolução da plataforma base **Connectid Cam Nuvem** — repositório `icmconnect/Cmaeras-e-alarmes`)
- **Objetivo:** Assistente pessoal inteligente de voz doméstico (inspirado no JARVIS para substituir a Alexa), integrando voz (wake word, STT, TTS), cérebro e memória persistente, automação residencial (Home Assistant / MQTT), segurança (Contact ID / WhatsApp / SIA) e câmeras/visão computacional (HLS / ICSee PTZ / Frigate), operando dentro do mesmo runtime Next.js.

---

## 2. Fase Atual
- **Fase Atual:** `FASE 1 — ARQUITETURA`
- **Status:** **CONCLUÍDA** (toda a arquitetura, schema de 10 tabelas, contratos de API, política de confirmação humana/idempotência e estratégia de voz documentados sem alterar código da aplicação; **aguardando aprovação explícita do usuário para iniciar a FASE 2 — FUNDAÇÃO**).

---

## 3. Estado da Última Execução
- Concluídas as 10 entregas obrigatórias da **FASE 1 — ARQUITETURA**:
  - Diagrama completo dos 7 módulos (`CORE`, `VOICE`, `SECURITY`, `VISION`, `HOME`, `EVENTS`, `CONTROL`) mantendo `lib/alarmStore.ts` como fonte única (`ADR-006`) e runtime único Next.js (`ADR-005`).
  - Decisão oficial de Banco & Auth (`ADR-007`): **PostgreSQL + JWT próprio (`bcryptjs` + cookie `HttpOnly`)**.
  - Schema relacional completo das 10 tabelas mínimas em `/docs/ARCHITECTURE.md`.
  - Contratos REST/SSE completos entre todos os módulos.
  - Política formal de confirmação humana (2 etapas / PIN / anti-ambiguidade `< 0.85` STT) e `Idempotency-Key` (`ADR-009`).
  - Estratégia híbrida de voz (`ADR-008`): `openWakeWord` local + Whisper local/fallback + ElevenLabs proxy server-side com fallback local Piper/Web Speech.
  - Plano de migração e aposentadoria do `/backend/` legado (`ADR-010`).
  - Skill nativa Contact ID / WhatsApp definida para `FLOREDO SECURITY` (Rota B — sem arquivos externos anexados).
- Nenhum código-fonte de aplicação foi alterado na FASE 1.

---

## 4. Arquitetura Implementada Hoje (Código em Execução) vs Projetada
- **Em Execução Hoje (Baseline FASE 0):**
  - Monolito Next.js 15 App Router na porta `3000`.
  - Motor Contact ID em memória (`lib/alarmStore.ts` + `/api/alarm/*` + SSE + `AlarmContext.tsx` + `AlarmsView` + `AlarmCardModal`).
  - Proxy reverso HLS (`/api/stream/hls/[camId]/[...path]`) + `VideoPlayer.tsx` (`hls.js`).
  - Auth ainda simulada em `context/AuthContext.tsx`; automações e mocks em memória; `/backend/` legado isolado.
- **Projetada na FASE 1 (Pronta para Implementação a partir da FASE 2):**
  - Persistência PostgreSQL (10 tabelas) + Auth JWT/`HttpOnly` com RBAC server-side + Módulos desacoplados `/lib/floredo/*` e `/app/api/floredo/*`.

---

## 5. Estrutura Real dos Diretórios (Pastas e Subpastas)
```text
/
├── app/
│   ├── api/
│   │   ├── alarm/{contact-id,control,events,settings,status,stream}/route.ts
│   │   ├── automation/{events,rules}/route.ts
│   │   ├── cameras/route.ts
│   │   ├── meusalarmes/route.ts
│   │   ├── meusmonitoramentos/route.ts
│   │   ├── minhasrondas/route.ts
│   │   ├── recordings/route.ts
│   │   ├── stream/[cameraId]/{route.ts,thumbnail/route.ts}
│   │   ├── stream/hls/[camId]/[...path]/route.ts
│   │   └── test/fulltime/[...slug]/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   ├── not-found.tsx
│   └── page.tsx
├── backend/                     # Servidor Express + Mongoose legado (a migrar/aposentar na FASE 2 — ADR-010)
├── components/
│   ├── {AlarmCardModal.tsx,CameraCard.tsx,MosaicGrid.tsx,NotificationCenter.tsx,RecordingCalendar.tsx,VideoPlayer.tsx}
│   ├── auth/LoginView.tsx
│   └── views/{AdminViews.tsx,AutomationView.tsx,UserView.tsx,UserViews.tsx}
├── context/{AlarmContext.tsx,AuthContext.tsx}
├── docs/{01-estrutura-diretorios.md,02-deploy-hostinger.md,03-deploy.md,ARCHITECTURE.md,DECISIONS.md,HANDOFF.md,INTEGRATIONS.md,ROADMAP.md,SECURITY.md}
├── frontend/Dockerfile
├── hooks/use-mobile.ts
├── lib/{alarmStore.ts,CircuitBreaker.ts,fulltimeClient.ts,hddService.ts,resilience.ts,utils.ts}
├── public/assets/
└── {.env.example,.eslintrc.json,.gitignore,bun.lock,docker-compose.yml,eslint.config.mjs,metadata.json,next-env.d.ts,next.config.ts,nginx.conf,package.json,postcss.config.mjs,tsconfig.json}
```

---

## 6. Funcionalidades Concluídas
- **Baseline funcional:** Painel Connectid Cam Nuvem, player HLS e proxy reverso, motor lógico Contact ID + SSE + Aba Alarmes + `AlarmCardModal`, bancada Fulltime.
- **FASE 0:** Auditoria completa e incremental do repositório real.
- **FASE 1:** Arquitetura unificada do FLOREDO (`ARCHITECTURE.md`, `DECISIONS.md` com `ADR-001` a `ADR-010`, `SECURITY.md`, `ROADMAP.md`, `HANDOFF.md`).

---

## 7. Funcionalidades Pendentes
- **FASE 2 (Próxima):** Provisionamento PostgreSQL, schema/migrations, autenticação JWT real + RBAC, substituição do `AuthContext.tsx` simulado, audit log, remoção de segredos hardcoded e aposentadoria do `/backend/` legado.
- **FASES 3–10:** Shell Frontend FLOREDO, `FLOREDO CORE` (LLM + memória), `FLOREDO SECURITY` (persistência + skill WhatsApp + SIA), `FLOREDO HOME` (HA + MQTT + simulados), `FLOREDO VISION` (`icsee-ptz` + Frigate), `FLOREDO VOICE` (`openWakeWord` + Whisper + ElevenLabs/Piper), testes e deploy.

---

## 8. Arquivos Modificados / Criados Nesta Etapa (FASE 1)
- **Atualizados:**
  - `/docs/ARCHITECTURE.md` (diagrama dos 7 módulos, matriz BD/Auth, 10 tabelas SQL, contratos API/SSE, confirmação humana, voz, migração legado, skill Contact ID/WhatsApp)
  - `/docs/DECISIONS.md` (`ADR-007`, `ADR-008`, `ADR-009`, `ADR-010`)
  - `/docs/ROADMAP.md` (FASE 1 marcada como concluída; FASE 2 detalhada)
  - `/docs/SECURITY.md` (política formal de confirmação, voz anti-ambiguidade e idempotência)
  - `/docs/HANDOFF.md`
- **Modificados em código da aplicação:** Nenhum (conforme regra da FASE 1).

---

## 9. Erros e Limitações Conhecidos
1. **Colisão `.next/` anterior (`bun run build` vs `next dev`):** `compile_applet` compila normalmente; validar build limpo na FASE 2 após mudanças de fundação.
2. **Camada WhatsApp externa e `icsee-ptz` ausentes:** Definido modelo nativo de skill WhatsApp para FASE 5; `icsee-ptz` segue pendente de importação para FASE 7.
3. **Auth e persistência atuais ainda em memória/simulação:** Correção planejada para a FASE 2.
4. **Stubs paralelos menores:** `/api/meusalarmes` e fallback `lib/fulltimeClient.ts` aguardam consolidação na FASE 5.
5. **Warnings pré-existentes:** 2 warnings `@next/next/no-img-element` (`CameraCard.tsx`, `NotificationCenter.tsx`), 0 erros.

---

## 10. Testes Realizados
- **Nesta etapa (FASE 1):** Revisão documental e consistência cruzada entre todos os documentos `/docs/*.md` e os arquivos reais do repositório. Nenhum código executável modificado.
- **Última verificação de build (`FASE 0 Incremental`):** `compile_applet` passou com sucesso.

---

## 11. Dependências
- **Instaladas (Raiz):** `next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `hls.js`, `lucide-react`, `motion`, `axios`, `@google/genai`, `@hookform/resolvers`, `eslint`, `eslint-config-next`.
- **Previstas para FASE 2 (não instaladas ainda):** driver/ORM PostgreSQL (`pg` / `drizzle-orm`), `bcryptjs`, `jose` ou `jsonwebtoken` (avaliar compatibilidade Edge/Node na Fase 2).
- **Legado (`/backend/`):** `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`, `winston`, `axios`, `jest`, `supertest`.

---

## 12. Variáveis de Ambiente Necessárias (Sem Valores Secretos)
- **Atuais:** `GEMINI_API_KEY`, `APP_URL`, `HDDMASTER_TOKEN`, `FULLTIME_API_URL`, `FULLTIME_TOKEN`, `FULLTIME_API_KEY`, `FULLTIME_SERVER_URL`, `FULLTIME_SERVER_KEY`, `ALARM_CONTROL_TOKEN`, `NGROK_AUTHTOKEN`.
- **Novas na FASE 2:** `DATABASE_URL`, `JWT_SECRET`, `INTEGRATIONS_MASTER_KEY`.
- **Fases 5–8:** `WHATSAPP_API_TOKEN`, `HOME_ASSISTANT_URL`, `HOME_ASSISTANT_TOKEN`, `MQTT_BROKER_URL`, `ELEVENLABS_API_KEY`, `FRIGATE_URL`.

---

## 13. Próximas Cinco Tarefas (FASE 2 — FUNDAÇÃO)
1. Obter aprovação explícita do usuário para iniciar a **FASE 2 — FUNDAÇÃO**.
2. Configurar PostgreSQL (`DATABASE_URL` via Cloud SQL/local) e criar migrations das 10 tabelas definidas em `ARCHITECTURE.md`.
3. Implementar autenticação real server-side (`/api/auth/login`, `/logout`, `/me`, `/register`) com `bcryptjs`, cookie `HttpOnly`, lockout (5 tentativas) e middleware RBAC, substituindo `AuthContext.tsx` simulado.
4. Implementar camada de `Idempotency-Key`, gravação em `floredo_actions_log` e remoção de segredos hardcoded (`JWT_SECRET` legado / tokens de exemplo).
5. Migrar o necessário do `/backend/` legado e validar `compile_applet` + `lint_applet` + `next build` limpo.

---

## 14. Instruções para Outra IA Continuar Sem Reconstruir o Trabalho
1. Leia primeiro `docs/HANDOFF.md`, seguido de `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`ADR-001` a `ADR-010`), `docs/SECURITY.md`, `docs/INTEGRATIONS.md` e `docs/ROADMAP.md`.
2. **Proibido:** criar segundo servidor (`ADR-005`), criar segundo estado de alarme (`ADR-006`) ou executar ações sensíveis sem confirmação humana e `Idempotency-Key` (`ADR-009`).
3. Não pule fases: só execute a **FASE 2 — FUNDAÇÃO** após aprovação explícita do usuário.
4. Ao concluir a FASE 2, atualize todos os arquivos em `/docs/` antes de prosseguir para a FASE 3.
