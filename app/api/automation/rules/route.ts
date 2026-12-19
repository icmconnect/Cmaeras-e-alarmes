import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

let automationRules: any[] = [
  {
    id: 'rule-1',
    name: 'Alerta de Movimento Noturno - Entrada Rua',
    description: 'Disparar alarme e notificar aplicativo se houver movimento entre 22:00 e 06:00',
    enabled: true,
    trigger: {
      type: 'event',
      deviceId: '2439e493d46d',
      eventType: 'movimento',
      schedule: { time: '22:00 - 06:00' }
    },
    actions: [
      { type: 'notify', message: 'Movimento suspeito detectado na Entrada Rua' },
      { type: 'command', command: 'gravar_hd', params: { duration: 60 } }
    ],
    triggerCount: 14,
    lastTriggered: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'rule-2',
    name: 'Detecção de Veículo - Corredor Lateral',
    description: 'Registrar placa e notificar porteiro ao identificar aproximação de veículo',
    enabled: true,
    trigger: {
      type: 'event',
      deviceId: 'd6ad53dbc0aa',
      eventType: 'veiculo'
    },
    actions: [
      { type: 'notify', message: 'Veículo detectado no Corredor Lateral' }
    ],
    triggerCount: 42,
    lastTriggered: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'rule-3',
    name: 'Reconhecimento Facial - Academia',
    description: 'Registrar acesso de alunos e liberar catraca por biometria facial',
    enabled: false,
    trigger: {
      type: 'event',
      deviceId: '5f596bf60441',
      eventType: 'face'
    },
    actions: [
      { type: 'command', command: 'liberar_acesso' },
      { type: 'notify', message: 'Acesso liberado' }
    ],
    triggerCount: 128,
    lastTriggered: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: automationRules
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newRule = {
      id: `rule-${Date.now()}`,
      name: body.name || 'Nova Regra de Automação',
      description: body.description || '',
      enabled: body.enabled !== false,
      trigger: body.trigger || { type: 'event', eventType: 'movimento' },
      actions: body.actions || [{ type: 'notify', message: 'Evento disparado' }],
      triggerCount: 0,
      lastTriggered: null
    };
    automationRules.unshift(newRule);
    return NextResponse.json({ success: true, data: newRule });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, enabled } = body;
    automationRules = automationRules.map(r => r.id === id ? { ...r, enabled } : r);
    return NextResponse.json({ success: true, message: 'Regra atualizada com sucesso' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    automationRules = automationRules.filter(r => r.id !== id);
    return NextResponse.json({ success: true, message: 'Regra excluída com sucesso' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
