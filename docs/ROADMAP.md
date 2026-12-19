# ROADMAP — Evolução para a Plataforma FLOREDO

> **Fase Atual:** `FASE 1 — ARQUITETURA` (**Concluída — aguardando aprovação explícita para iniciar FASE 2 — FUNDAÇÃO**)

---

## Visão Geral das Fases (Método Obrigatório)

| Fase | Nome | Status | Critério de Conclusão |
|---|---|---|---|
| **FASE 0** | Auditoria do Projeto Existente | **CONCLUÍDA** | Diagnóstico técnico + auditoria incremental baseados em arquivos reais + docs iniciais em `/docs/` |
| **FASE 1** | Arquitetura e Contratos | **CONCLUÍDA** | Diagrama dos 7 módulos, `ADR-007` a `ADR-010`, schema de 10 tabelas PostgreSQL, contratos API/SSE, política de confirmação humana/idempotência e estratégia de voz |
| **FASE 2** | Fundação (Auth, BD, Logs) | **PRÓXIMA (Pendente de aprovação)** | Conexão PostgreSQL + migrations do schema, auth real JWT/`HttpOnly` + `bcryptjs`, RBAC server-side substituindo `AuthContext` simulado, audit log, remoção de segredos hardcoded e aposentadoria do `/backend/` legado |
| **FASE 3** | Frontend Base FLOREDO | Pendente | Novo shell FLOREDO (conversa central, indicadores escuta/processamento/resposta, histórico, painéis preservados em `FLOREDO CONTROL`) |
| **FASE 4** | Backend & FLOREDO CORE | Pendente | Orquestrador, memória contextual persistente, roteador multi-provedor de IA (`@google/genai` server-side + local fallback) e fila de confirmação explícita |
| **FASE 5** | Alarmes (FLOREDO SECURITY) | Pendente | Persistência de `lib/alarmStore.ts` em `alarm_state`/`alarm_events`, skill nativa Contact ID/WhatsApp e preparo SIA/MQTT |
| **FASE 6** | Casa Inteligente (FLOREDO HOME) | Pendente | Adaptadores Home Assistant + MQTT server-side + dispositivos virtuais (`is_simulated: true`) + rotinas locais offline |
| **FASE 7** | Câmeras & Visão (FLOREDO VISION) | Pendente | Integração streams HLS existentes + auditoria/acoplamento `icsee-ptz`, go2rtc/RTSP e Frigate |
| **FASE 8** | Voz & Memória (FLOREDO VOICE) | Pendente | Wake word local (`openWakeWord`), STT híbrido, ElevenLabs proxy TTS + Piper fallback, memória longa e guarda anti-ambiguidade |
| **FASE 9** | Testes & Hardening | Pendente | Testes funcionais, RBAC, idempotência, recuperação offline e auditoria final de segurança |
| **FASE 10** | Implantação | Pendente | Guias finais, backup, build limpo e deploy somente com autorização explícita |

---

## Detalhamento Imediato da FASE 2 — FUNDAÇÃO (A Executar Após Aprovação)
1. Provisionar/configurar `DATABASE_URL` (PostgreSQL) e `JWT_SECRET` + `INTEGRATIONS_MASTER_KEY` no ambiente.
2. Criar camada de dados SQL com migrations para as 10 tabelas definidas em `ARCHITECTURE.md`.
3. Implementar `/api/auth/{login,logout,me,register}` e middleware RBAC server-side migrando as regras de `User.js`/`auth.controller.js`.
4. Atualizar `AuthContext.tsx` e `LoginView.tsx` para usar sessão HTTP-only real (removendo persistência de privilégios em `localStorage`).
5. Implementar middleware/helper de `Idempotency-Key` e gravação inicial em `floredo_actions_log`.
6. Remover tokens/segredos de fallback hardcoded (`lib/fulltimeClient.ts`, `AdminViews.tsx`, `/backend/`) e validar `npm run build` limpo.
