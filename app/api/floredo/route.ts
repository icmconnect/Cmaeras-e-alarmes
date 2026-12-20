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
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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
    const reply = (await askOpenClaw(message)) || (await askGemini(message));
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
