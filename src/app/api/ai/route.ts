import { NextRequest, NextResponse } from 'next/server';

const TEXT_URL = 'https://text.pollinations.ai';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, model, jsonMode } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Missing messages array' }, { status: 400 });
    }

    const res = await fetch(TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        model: model || 'openai',
        jsonMode: jsonMode ?? false,
        seed: Math.floor(Math.random() * 100000),
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Pollinations error: ${res.status}` }, { status: res.status });
    }

    const text = await res.text();
    return NextResponse.json({ result: text });
  } catch (e) {
    console.error('Pollinations AI proxy error:', e);
    return NextResponse.json({ error: 'AI generation failed' }, { status: 502 });
  }
}
