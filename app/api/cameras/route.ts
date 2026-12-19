import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // MOCK: Lista expandida com várias câmeras para simular o volume real do cliente
  const mockCameras = [
    { id: 'cam-001', name: 'Entrada Principal' },
    { id: 'cam-002', name: 'Garagem' },
    { id: 'cam-003', name: 'Fundos' },
    { id: 'cam-004', name: 'Corredor' },
    { id: 'cam-005', name: 'Recepção' },
    { id: 'cam-006', name: 'Estoque' },
    { id: 'cam-007', name: 'Escritório' },
    { id: 'cam-008', name: 'Pátio Externo' },
    { id: 'cam-009', name: 'Portaria' },
    { id: 'cam-010', name: 'Doca de Carga' },
  ];

  return NextResponse.json({ cameras: mockCameras });
}
