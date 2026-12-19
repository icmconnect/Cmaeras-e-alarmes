import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const HDD_BASE = 'https://hddmaster.com.br';

export async function GET(req: NextRequest, { params }: { params: Promise<{ camId: string, path: string[] }> }) {
  const { camId, path } = await params;
  const wildcardPath = path.join('/');
  const TOKEN = process.env.HDDMASTER_TOKEN;
  
  const searchParams = req.nextUrl.search;

  try {
    const upstream = await fetch(`${HDD_BASE}/${camId}/${wildcardPath}${searchParams}`, {
      headers: { 'Authorization': `Bearer ${TOKEN}` }
    });

    if (!upstream.ok) {
      return new NextResponse(null, { status: upstream.status });
    }

    // In Next.js, upstream.body is already a Web ReadableStream
    return new NextResponse(upstream.body, {
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/x-mpegURL',
        'Cache-Control': 'no-cache',
      }
    });
  } catch (err) {
    console.error("HLS Proxy error:", err);
    return new NextResponse(null, { status: 500 });
  }
}
