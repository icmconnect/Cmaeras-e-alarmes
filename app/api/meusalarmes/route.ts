import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  // MOCK: Simula eventos/alarmes retornados pelo backend real
  const mockAlarms = [
    {
      id: 'evt-1',
      cameraId: 'cam-001',
      timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
      thumbnailUrl: 'https://picsum.photos/seed/alarm1/200/150', 
      type: 'Movimento Detectado'
    },
    {
      id: 'evt-2',
      cameraId: 'cam-002',
      timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 horas atrás
      thumbnailUrl: 'https://picsum.photos/seed/alarm2/200/150',
      type: 'Alarme de Zona'
    }
  ];
  return NextResponse.json({ data: mockAlarms });
}
