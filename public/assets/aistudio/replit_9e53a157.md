# Painel de Alarme

Painel web para acompanhar eventos Contact ID, consultar o estado lógico do sistema e revisar o histórico recebido.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Secret `ALARM_CONTROL_TOKEN` — protects event history, live updates, and arm/disarm API commands
- Secret `NGROK_AUTHTOKEN` — opens the public TCP tunnel to the local Contact ID receiver

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/alarm-panel` — React dashboard and same-origin Socket.IO client
- `artifacts/api-server/src/lib/alarm.ts` — alarm state, event parsing, Socket.IO, and TCP receiver
- `artifacts/api-server/src/routes/alarm.ts` — status, event history, arm, and disarm endpoints
- `lib/api-spec/openapi.yaml` — API contract
- `lib/db/src/schema/alarm.ts` — persisted alarm state and event history

## Architecture decisions

- The arm/disarm endpoints change the app's logical status only; Contact ID reporting does not send commands to the physical panel.
- Event history and the live event stream require `ALARM_CONTROL_TOKEN`; the status endpoint remains available for initial display.
- Event records and logical status are persisted in PostgreSQL.

## Product

- Displays the current logical armed state and recent Contact ID events.
- Sends authenticated state changes and updates connected dashboards in real time.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Replit's published app endpoint does not accept raw TCP directly; ngrok forwards the public TCP endpoint to the local receiver.
- ngrok TCP endpoints on its free plan require a valid payment method on the ngrok account.
- The TCP listener uses port `8080`; the HTTP API uses the artifact service port.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
