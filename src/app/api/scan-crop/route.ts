import { NextResponse } from 'next/server';
import { identifyDiseaseOrPest } from '@/ai/flows/image-based-disease-id';

export const runtime = 'nodejs';
export const maxDuration = 120;

// Mobile compresses to ~1280px JPEG (a few hundred KB). 4MB of base64 text
// is generous headroom and stays under Vercel's request-body cap.
const MAX_DATA_URI_CHARS = 4 * 1024 * 1024;

export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const photoDataUri = typeof b?.photoDataUri === 'string' ? b.photoDataUri : '';
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,/.test(photoDataUri))
    return NextResponse.json({ ok: false, error: 'A base64 image data URI (JPEG/PNG/WEBP) is required.' }, { status: 400 });
  if (photoDataUri.length > MAX_DATA_URI_CHARS)
    return NextResponse.json({ ok: false, error: 'Photo is too large. Please retake it — the app compresses photos automatically.' }, { status: 413 });
  try {
    const r = await identifyDiseaseOrPest({
      photoDataUri,
      language: typeof b.language === 'string' && b.language ? b.language.slice(0, 10) : 'en',
    });
    return NextResponse.json({ ok: true, possibleIssues: r.possibleIssues });
  } catch (e) {
    console.error('api/scan-crop failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'Crop scan AI is unavailable right now. Please try again.' }, { status: 502 });
  }
}
