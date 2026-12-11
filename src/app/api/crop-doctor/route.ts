import { NextResponse } from 'next/server';
import { getCropAdvice } from '@/ai/flows/ai-crop-advice';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const question = typeof b?.question === 'string' ? b.question.trim() : '';
  if (!question || question.length > 2000) return NextResponse.json({ ok: false, error: 'A question (up to 2000 characters) is required.' }, { status: 400 });
  try {
    const r = await getCropAdvice({
      question,
      language: typeof b.language === 'string' && b.language ? b.language.slice(0, 10) : 'en',
      crop: typeof b.crop === 'string' && b.crop ? b.crop.slice(0, 100) : undefined,
      location: typeof b.location === 'string' && b.location ? b.location.slice(0, 100) : undefined,
    });
    return NextResponse.json({ ok: true, englishAdvice: r.englishAdvice, translatedAdvice: r.translatedAdvice });
  } catch (e) {
    console.error('api/crop-doctor failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'Crop Doctor AI is unavailable right now. Please try again.' }, { status: 502 });
  }
}
