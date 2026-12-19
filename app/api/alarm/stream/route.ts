import { NextRequest, NextResponse } from 'next/server';
import {
  getAlarmPublicStatus,
  subscribeAlarmUpdates,
  verifyAlarmControlToken,
} from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = verifyAlarmControlToken(req);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        success: false,
        tokenRequired: true,
        error: 'Token de controle do alarme obrigatório para assinar o stream em tempo real.',
      },
      { status: 401 }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const sendChunk = (eventName: string, data: unknown) => {
        try {
          const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        } catch {
          // Stream já encerrado
        }
      };

      sendChunk('connected', {
        status: 'connected',
        state: getAlarmPublicStatus(),
      });

      const unsubscribe = subscribeAlarmUpdates((update) => {
        sendChunk('alarm', update);
      });

      const heartbeat = setInterval(() => {
        sendChunk('ping', { ts: Date.now() });
      }, 20000);

      const cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Já fechado
        }
      };

      req.signal.addEventListener('abort', cleanup, { once: true });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
