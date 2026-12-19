/**
 * FLOREDO — registro dos módulos externos (OpenClaw, Home Assistant,
 * Frigate, icsee-ptz, MQTT).
 *
 * Aditivo e sem efeito colateral: nada aqui é importado pelas telas atuais.
 * A ligação real acontece nas Fases 4 (CORE), 6 (HOME) e 7 (VISION) do
 * docs/ROADMAP.md. Segredos nunca ficam neste arquivo — só os NOMES das
 * variáveis de ambiente esperadas no servidor.
 */

export type FloredoPhase = 4 | 6 | 7 | 8;

export interface FloredoModule {
  id: "openclaw" | "home-assistant" | "frigate" | "icsee-ptz" | "mqtt";
  name: string;
  role: string;
  phase: FloredoPhase;
  /** Repositório de origem (fork do Gustavo ou upstream). */
  source: string;
  /** Variáveis de ambiente server-side esperadas (sem valores). */
  env: readonly string[];
  /** true = roda só na rede local/VPN, nunca exposto direto à internet. */
  lanOnly: boolean;
}

export const FLOREDO_MODULES: readonly FloredoModule[] = [
  {
    id: "openclaw",
    name: "OpenClaw",
    role: "Cérebro/agente: conversa, memória e ferramentas no PC/servidor de casa (web + WhatsApp)",
    phase: 4,
    source: "icmconnect/openclaw",
    env: ["OPENCLAW_BASE_URL", "OPENCLAW_TOKEN"],
    lanOnly: true,
  },
  {
    id: "home-assistant",
    name: "Home Assistant",
    role: "Hub da casa: dispositivos, sensores e rotinas locais (ponte OpenClawHomeAssistant)",
    phase: 6,
    source: "icmconnect/OpenClawHomeAssistant",
    env: ["HOME_ASSISTANT_BASE_URL", "HOME_ASSISTANT_TOKEN"],
    lanOnly: true,
  },
  {
    id: "frigate",
    name: "Frigate (CamerasIA)",
    role: "Olhos: detecção pessoa/carro/animal em tempo real e gravação 24/7",
    phase: 7,
    source: "icmconnect/CamerasIA",
    env: ["FRIGATE_BASE_URL"],
    lanOnly: true,
  },
  {
    id: "icsee-ptz",
    name: "icsee-ptz",
    role: "Câmeras ICSee/XMEye: vídeo ao vivo, PTZ, movimento e alto-falante",
    phase: 7,
    source: "icmconnect/icsee-ptz",
    env: ["ICSEE_PTZ_BASE_URL", "ICSEE_PTZ_TOKEN"],
    lanOnly: true,
  },
  {
    id: "mqtt",
    name: "Mosquitto (MQTT)",
    role: "Barramento de eventos: Frigate → FLOREDO / Home Assistant",
    phase: 6,
    source: "eclipse-mosquitto",
    env: ["MQTT_URL", "MQTT_USERNAME", "MQTT_PASSWORD"],
    lanOnly: true,
  },
] as const;

export function modulesByPhase(phase: FloredoPhase): FloredoModule[] {
  return FLOREDO_MODULES.filter((m) => m.phase === phase);
}

/**
 * Quais módulos já têm todas as variáveis presentes no ambiente do servidor.
 * Chamar só no servidor (route handlers / server components).
 */
export function configuredModules(
  env: Record<string, string | undefined> = process.env,
): FloredoModule[] {
  return FLOREDO_MODULES.filter((m) =>
    m.env.every((key) => Boolean(env[key]?.trim())),
  );
}
