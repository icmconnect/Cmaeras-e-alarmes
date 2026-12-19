import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const STREAM_BASE = 'https://connect-363.servicestream.io:8060';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ cameraId: string }> }
) {
  const { cameraId } = await params;

  return NextResponse.json({
    success: true,
    data: {
      cameraId,
      streamUrl: `${STREAM_BASE}/${cameraId}/index.m3u8`,
      thumbnailUrl: `${STREAM_BASE}/${cameraId}/last.jpg`,
      protocol: 'hls',
      quality: 'auto',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    }
  });
}
