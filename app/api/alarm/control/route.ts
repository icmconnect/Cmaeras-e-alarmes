import { NextRequest, NextResponse } from 'next/server';
import {
  applyLogicalAlarmCommand,
  getAlarmPublicStatus,
  verifyAlarmControlToken,
} from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getAlarmPublicStatus();
  return NextResponse.json({
    success: true,
    state: status,
  });
}

export async function POST(req: NextRequest) {
  const auth = verifyAlarmControlToken(req);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        success: false,
        tokenRequired: true,
        error: 'Token de controle do alarme (ALARM_CONTROL_TOKEN) obrigatório para enviar comandos.',
      },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const action = body?.action;
    const zone = typeof body?.zone === 'string' ? body.zone : 'Todas as zonas';
    const user = typeof body?.user === 'string' ? body.user : 'Cliente';
    const partition = typeof body?.partition === 'string' ? body.partition : '01';

    if (action !== 'arm' && action !== 'disarm' && action !== 'partial') {
      return NextResponse.json(
        { success: false, error: 'Ação inválida. Use arm, partial ou disarm.' },
        { status: 400 }
      );
    }

    const result = applyLogicalAlarmCommand({
      action,
      zone,
      user,
      partition,
    });

    return NextResponse.json({
      success: true,
      state: result.state,
      event: result.event,
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }
}
