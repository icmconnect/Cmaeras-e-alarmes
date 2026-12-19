# Alarme: Contact ID (sem Fulltime)

Decisao Gustavo 2026-12-19: **Fulltime nao usar mais, nada dessa empresa.**

- Protocolo: Contact ID (Ademco) das centrais VET e alarmes recentes.
- Frontend/logica: `lib/alarmStore.ts` + `app/api/alarm/*` (parser, catalogo 100-602, SSE).
- Backend: `backend/src/services/contact-id.service.js` (parser + fila armar/desarmar).
- Fulltime: `lib/fulltimeClient.ts`, `backend/src/services/fulltime.*` viraram stubs desativados.
- Proximo: receptor TCP/IP SIA DC-09 + IP da central de casa p/ armar/desarmar real.
