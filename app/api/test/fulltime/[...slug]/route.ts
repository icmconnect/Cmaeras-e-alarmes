// app/api/test/fulltime/[...slug]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { fulltimeClient } from '@/lib/fulltimeClient';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await params;
  const path = slug.join('/');

  try {
    // 1. Auth Test
    if (path === 'auth') {
      const result = await fulltimeClient.authenticate();
      return NextResponse.json({
        success: true,
        message: 'Autenticação Fulltime bem-sucedida',
        data: result
      });
    }

    // 2. Cameras Test
    if (path === 'cameras') {
      const cameras = await fulltimeClient.getCameras();
      return NextResponse.json({
        success: true,
        message: `${cameras.length} câmeras encontradas no HDDMaster`,
        data: cameras
      });
    }

    // 3. Live Stream Test: stream/[cameraId]
    if (path.startsWith('stream/')) {
      const cameraId = slug[1] || 'cam-01';
      const stream = await fulltimeClient.getLiveStream(cameraId);
      return NextResponse.json({
        success: true,
        message: 'Stream obtido com sucesso',
        data: stream
      });
    }

    // 4. Recordings Test: recordings/[cameraId]
    if (path.startsWith('recordings/')) {
      const cameraId = slug[1] || 'cam-01';
      const searchParams = req.nextUrl.searchParams;
      const startDate = searchParams.get('startDate') || undefined;
      const endDate = searchParams.get('endDate') || undefined;

      const recordings = await fulltimeClient.getRecordings(cameraId, startDate, endDate);
      return NextResponse.json({
        success: true,
        message: `${recordings.length || 0} gravações encontradas`,
        data: recordings
      });
    }

    // 5. System Status Test
    if (path === 'system') {
      const [auth, cameras, status, alarm] = await Promise.all([
        fulltimeClient.authenticate().catch(e => ({ error: e.message })),
        fulltimeClient.getCameras().catch(e => ({ error: e.message })),
        fulltimeClient.getSystemStatus().catch(e => ({ error: e.message })),
        fulltimeClient.getAlarmStatus().catch(e => ({ error: e.message }))
      ]);

      const results = { auth, cameras, status, alarm };
      const allOk = Object.values(results).every((r: any) => !r.error);

      return NextResponse.json({
        success: allOk,
        message: allOk ? 'Todos os testes do sistema passaram!' : 'Alguns testes reportaram avisos',
        results
      });
    }

    return NextResponse.json({
      error: `Endpoint /api/test/fulltime/${path} não encontrado`
    }, { status: 404 });

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: 'Erro na requisição Fulltime',
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await params;
  const path = slug.join('/');

  try {
    if (path === 'alarm') {
      const body = await req.json().catch(() => ({}));
      const { action = 'arm', zone = 'all' } = body;
      const result = await fulltimeClient.setAlarm(action, zone);
      return NextResponse.json({
        success: true,
        message: `Alarme ${action} executado com sucesso no HDDMaster`,
        data: result
      });
    }

    return NextResponse.json({
      error: `Endpoint POST /api/test/fulltime/${path} não suportado`
    }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: 'Erro no comando de alarme Fulltime',
      error: error.message
    }, { status: 500 });
  }
}
