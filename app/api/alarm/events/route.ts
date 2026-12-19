import { NextRequest, NextResponse } from 'next/server';
import { getAlarmEvents, getAlarmPublicStatus, verifyAlarmControlToken } from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = verifyAlarmControlToken(req);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        success: false,
        tokenRequired: true,
        error: 'Token de controle do alarme (ALARM_CONTROL_TOKEN) obrigatório para acessar o histórico.',
      },
      { status: 401 }
    );
  }

  const limitParam = req.nextUrl.searchParams.get('limit');
  const limit = limitParam ? Number(limitParam) || 50 : 50;

  return NextResponse.json({
    success: true,
    state: getAlarmPublicStatus(),
    events: getAlarmEvents(limit),
    tokenProtected: auth.tokenRequired,
  });
}
