import { NextResponse } from 'next/server';
import { generalChat } from '@/ai/flows/general-chat-flow';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const prompt = typeof b?.prompt === 'string' ? b.prompt.trim() : '';
  if (!prompt || prompt.length > 4000) return NextResponse.json({ ok: false, error: 'A prompt (up to 4000 characters) is required.' }, { status: 400 });
  try {
    const r = await generalChat({ prompt });
    return NextResponse.json({ ok: true, response: r.response });
  } catch (e) {
    console.error('api/chat failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'AI chat is unavailable right now. Please try again.' }, { status: 502 });
  }
}
