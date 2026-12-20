import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM = "Você é o Floredo, assistente pessoal do Gustavo. Responda em português brasileiro, curto e direto, como conversa por voz. Não invente ações executadas.";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function askOpenClaw(message: string): Promise<string | null> {
  const base = process.env.OPENCLAW_BASE_URL?.trim().replace(/\/$/, "");
  if (!base) return null;
  const response = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.OPENCLAW_TOKEN ? { Authorization: `Bearer ${process.env.OPENCLAW_TOKEN}` } : {}),
    },
    body: JSON.stringify({
      model: process.env.OPENCLAW_MODEL || "openclaw",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: message },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error(`OpenClaw respondeu ${response.status}`);
  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

async function askGemini(message: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
      signal: AbortSignal.timeout(45000),
    },
  );
  if (!response.ok) throw new Error(`Gemini respondeu ${response.status}`);
  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim() || null;
}

// Ponte Home Assistant: só age em entidade da allowlist
// FLOREDO_HA_ENTITIES='{"luz da sala":"light.sala","portao":"cover.portao"}'
// Sem HA_BASE_URL/HA_TOKEN/allowlist, retorna null (não inventa ação).
async function homeAssistant(message: string): Promise<string | null> {
  const base = process.env.HA_BASE_URL?.trim().replace(/\/$/, "");
  const token = process.env.HA_TOKEN?.trim();
  if (!base || !token) return null;
  let entities: Record<string, string> = {};
  try { entities = JSON.parse(process.env.FLOREDO_HA_ENTITIES || "{}"); } catch { return null; }
  const text = message.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const on = /\b(acende|acender|liga|ligar|abre|abrir)\b/.test(text);
  const off = /\b(apaga|apagar|desliga|desligar|fecha|fechar)\b/.test(text);
  if (on === off) return null;
  const hit = Object.entries(entities).find(([name]) =>
    text.includes(name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
  if (!hit) return null;
  const [name, entityId] = hit;
  const domain = entityId.split(".")[0];
  const service = domain === "cover" ? (on ? "open_cover" : "close_cover") : (on ? "turn_on" : "turn_off");
  const response = await fetch(`${base}/api/services/${domain}/${service}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ entity_id: entityId }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Home Assistant respondeu ${response.status}`);
  return `Pronto, Gustavo: ${name} ${on ? "ligado/aberto" : "desligado/fechado"}.`;
}

export async function POST(request: Request) {
  let message = "";
  try {
    const body = await request.json();
    message = typeof body?.message === "string" ? body.message.trim().slice(0, 2000) : "";
  } catch {
    return json({ error: "Pedido inválido." }, 400);
  }
  if (!message) return json({ error: "Fale ou escreva alguma coisa." }, 400);

  try {
    const reply = (await homeAssistant(message)) || (await askOpenClaw(message)) || (await askGemini(message));
    if (!reply) {
      return json(
        { error: "PWA pronto, mas o cérebro ainda não está ligado. Falta OPENCLAW_BASE_URL ou GEMINI_API_KEY no servidor." },
        503,
      );
    }
    return json({ reply });
  } catch (error) {
    console.error("Floredo API:", error instanceof Error ? error.message : "erro desconhecido");
    return json({ error: "Não consegui falar com o cérebro do Floredo agora." }, 502);
  }
}
