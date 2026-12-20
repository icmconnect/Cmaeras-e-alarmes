// Endpoint da skill Alexa "Alexa, abre Floredo" (pt-BR).
// A Alexa acorda; quem responde é o Floredo (OpenClaw atrás, quando ligado).
// Sem OPENCLAW_BASE_URL/OPENCLAW_TOKEN, responde fallback local — nunca inventa
// que o cérebro está ligado. Segredos só em variáveis de ambiente.
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AlexaEnvelope = {
  session?: { application?: { applicationId?: string } };
  context?: { System?: { application?: { applicationId?: string } } };
  request?: {
    type?: string;
    timestamp?: string;
    intent?: { name?: string; slots?: Record<string, { value?: string }> };
  };
};

function speak(text: string, endSession = false) {
  return NextResponse.json({
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      reprompt: endSession
        ? undefined
        : { outputSpeech: { type: "PlainText", text: "Pode falar, estou ouvindo." } },
      shouldEndSession: endSession,
    },
  });
}

async function askFloredo(query: string): Promise<string> {
  const base = process.env.OPENCLAW_BASE_URL;
  const token = process.env.OPENCLAW_TOKEN;
  if (!base || !token) {
    return "O Floredo ainda não está ligado ao cérebro OpenClaw. A skill está pronta; falta conectar o servidor.";
  }
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        model: process.env.OPENCLAW_MODEL || "openclaw",
        messages: [
          { role: "system", content: "Você é o Floredo, assistente da casa do Gustavo. Responda curto, em português, para ser ouvido." },
          { role: "user", content: query },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return "O Floredo não respondeu agora. Tenta de novo em instantes.";
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return data.choices?.[0]?.message?.content?.trim() || "Não entendi. Pode repetir?";
  } catch {
    return "O Floredo não respondeu agora. Tenta de novo em instantes.";
  }
}

export async function POST(request: Request) {
  let body: AlexaEnvelope;
  try {
    body = (await request.json()) as AlexaEnvelope;
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // Trava: só a skill do Gustavo (id vem do Alexa Developer Console).
  const expectedId = process.env.ALEXA_SKILL_ID;
  const gotId =
    body.session?.application?.applicationId ||
    body.context?.System?.application?.applicationId;
  if (expectedId && gotId !== expectedId) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  // Anti-replay: timestamp da Alexa dentro de 150s.
  const ts = body.request?.timestamp ? Date.parse(body.request.timestamp) : NaN;
  if (!Number.isNaN(ts) && Math.abs(Date.now() - ts) > 150_000) {
    return NextResponse.json({ error: "stale request" }, { status: 400 });
  }

  const type = body.request?.type;
  if (type === "LaunchRequest") {
    return speak("Oi, Gustavo. Floredo aqui. O que você precisa?");
  }
  if (type === "SessionEndedRequest") return speak("Até mais.", true);
  if (type === "IntentRequest") {
    const name = body.request?.intent?.name || "";
    if (name === "AMAZON.StopIntent" || name === "AMAZON.CancelIntent") {
      return speak("Beleza, encerrando.", true);
    }
    if (name === "AMAZON.HelpIntent") {
      return speak("Me pergunta qualquer coisa, ou pede para ver câmeras, luzes e portão.");
    }
    const query =
      body.request?.intent?.slots?.query?.value?.trim() || "oi";
    return speak(await askFloredo(query));
  }
  return speak("Não entendi. Pode repetir?");
}
