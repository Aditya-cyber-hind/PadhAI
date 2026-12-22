import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url');
  if (!url) return new Response('Missing url', { status: 400 });

  const allowed = [
    'lh3.googleusercontent.com',
    'lh4.googleusercontent.com',
    'lh5.googleusercontent.com',
    'lh6.googleusercontent.com',
    'lh7.googleusercontent.com',
  ];

  try {
    const parsed = new URL(url);
    if (!allowed.includes(parsed.hostname)) {
      return new Response('Host not allowed', { status: 403 });
    }
  } catch {
    return new Response('Invalid url', { status: 400 });
  }

  try {
    const res = await fetch(url);
    if (!res.ok) return new Response('Upstream error', { status: res.status });
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = await res.arrayBuffer();
    return new Response(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    });
  } catch {
    return new Response('Fetch failed', { status: 502 });
  }
}