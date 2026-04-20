import { NextRequest, NextResponse } from 'next/server';

const BASE = 'https://api.freetouse.com/v3';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get('path');
  if (!path) {
    return NextResponse.json({ error: 'Missing path parameter' }, { status: 400 });
  }

  // Validate path to prevent SSRF - only allow /music/* paths
  if (!path.startsWith('/music/')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  const url = new URL(`${BASE}${path}`);
  // Forward all other query params except 'path'
  searchParams.forEach((value, key) => {
    if (key !== 'path') url.searchParams.set(key, value);
  });

  try {
    const res = await fetch(url.toString(), {
      headers: { 'Accept': 'application/json' },
      next: { revalidate: 60 }, // cache for 60s
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream API error: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (e) {
    console.error('FreeToUse proxy error:', e);
    return NextResponse.json({ error: 'Failed to fetch from upstream' }, { status: 502 });
  }
}
