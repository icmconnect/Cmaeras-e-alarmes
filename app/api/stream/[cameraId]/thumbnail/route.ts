import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const STREAM_BASE = 'https://connect-363.servicestream.io:8060';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ cameraId: string }> }
) {
  const { cameraId } = await params;
  const targetUrl = `${STREAM_BASE}/${cameraId}/last.jpg`;

  try {
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'ConnectID-App/1.0'
      },
      next: { revalidate: 5 }
    });

    if (!res.ok) {
      // Return redirect to placeholder or 404
      return NextResponse.redirect(new URL('/placeholder-camera.jpg', req.url));
    }

    return new NextResponse(res.body, {
      headers: {
        'Content-Type': res.headers.get('content-type') || 'image/jpeg',
        'Cache-Control': 'public, max-age=5, s-maxage=5',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch {
    return NextResponse.redirect(new URL('/placeholder-camera.jpg', req.url));
  }
}
