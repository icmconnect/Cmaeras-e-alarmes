import { NextRequest, NextResponse } from 'next/server';
import { getAlarmSettings, updateAlarmSettings } from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    success: true,
    config: getAlarmSettings(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = updateAlarmSettings({
      brand: body?.brand,
      type: body?.type,
      model: body?.model,
      apiUrl: body?.apiUrl,
      apiKey: body?.apiKey,
      zonesCount: typeof body?.zonesCount === 'number' ? body.zonesCount : undefined,
      lastUpdatedBy: body?.lastUpdatedBy,
    });

    return NextResponse.json({
      success: true,
      message: 'Configurações de alarme salvas com sucesso!',
      config: updated,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Erro ao salvar configuração de alarme' },
      { status: 400 }
    );
  }
}
