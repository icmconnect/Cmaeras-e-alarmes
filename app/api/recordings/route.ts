import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const cameraId = searchParams.get('cameraId') || 'cam-001';

  // MOCK: Simula gravações retornadas pelo backend real
  const mockRecordings = [
    { id: `${cameraId}-1`, startTime: `${date}T10:00:00Z`, endTime: `${date}T10:15:00Z` },
    { id: `${cameraId}-2`, startTime: `${date}T14:30:00Z`, endTime: `${date}T14:45:00Z` },
    { id: `${cameraId}-3`, startTime: `${date}T18:00:00Z`, endTime: `${date}T18:30:00Z` },
  ];

  return NextResponse.json({ recordings: mockRecordings });
}
