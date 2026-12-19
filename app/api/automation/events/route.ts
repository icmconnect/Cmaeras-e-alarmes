import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const RECENT_EVENTS = [
  {
    id: 'evt-1',
    deviceId: '107c9326e906',
    deviceName: 'GR Team',
    type: 'pessoa',
    topic: 'automacao/cameras/107c9326e906/eventos/pessoa',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    details: 'Pessoa identificada no salão principal'
  },
  {
    id: 'evt-2',
    deviceId: '2439e493d46d',
    deviceName: 'Entrada Rua',
    type: 'movimento',
    topic: 'automacao/cameras/2439e493d46d/eventos/movimento',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    details: 'Movimento detectado no portão de pedestres'
  },
  {
    id: 'evt-3',
    deviceId: 'd6ad53dbc0aa',
    deviceName: 'Corredor Lateral',
    type: 'veiculo',
    topic: 'automacao/cameras/d6ad53dbc0aa/eventos/veiculo',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    details: 'Veículo detectado em manobra'
  },
  {
    id: 'evt-4',
    deviceId: '5f596bf60441',
    deviceName: 'Academia',
    type: 'face',
    topic: 'automacao/cameras/5f596bf60441/eventos/face',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    details: 'Reconhecimento facial validado com 98% de confiança'
  },
  {
    id: 'evt-5',
    deviceId: 'central-alarme',
    deviceName: 'Central de Alarme',
    type: 'alarme',
    topic: 'automacao/alarme/status',
    severity: 'critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    details: 'Verificação de integridade dos sensores de perímetro'
  }
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: RECENT_EVENTS
  });
}
