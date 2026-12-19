import { NextRequest, NextResponse } from 'next/server';
import {
  ingestContactIdEvent,
  parseContactIdPayload,
  verifyAlarmControlToken,
} from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = verifyAlarmControlToken(req);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        success: false,
        tokenRequired: true,
        error: 'Token de controle do alarme inválido ou ausente.',
      },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed =
      typeof body?.raw === 'string' && !body?.eventCode
        ? parseContactIdPayload(body.raw)
        : parseContactIdPayload(body);

    if (!parsed) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Formato Contact ID inválido. Use um frame Ademco padrão (ex: 1234 18 3 401 01 001) ou campos qualifier/eventCode/partition/zoneOrUser.',
        },
        { status: 400 }
      );
    }

    const result = ingestContactIdEvent(parsed);

    return NextResponse.json({
      success: true,
      parsed,
      state: result.state,
      event: result.event,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Payload JSON inválido ao processar evento Contact ID.' },
      { status: 400 }
    );
  }
}
