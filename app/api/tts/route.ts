import { GoogleGenAI } from '@google/genai';
import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { BIBLE_QUESTIONS } from '@/lib/questions';
import { getLocalizedQuestion } from '@/lib/questionTranslations';
import type { AppLanguage } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Tried in order. Each model has its own free-tier daily quota.
const TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
];
const TTS_MODEL = TTS_MODELS[0];

const ALLOWED_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;
type AllowedVoice = (typeof ALLOWED_VOICES)[number];

const PHRASES = {
  'next-question': {
    en: 'Next question.',
    tl: 'Susunod na tanong.',
    ceb: 'Sunod nga pangutana.',
  },
} as const;

type PhraseId = keyof typeof PHRASES;

// The narrator rolls one of these when it reads a question a second time.
const REPEAT_PHRASES: Record<AppLanguage, string[]> = {
  en: ['Let me repeat.', 'Once again.', 'I will repeat.', "I'll repeat the question."],
  tl: ['Uulitin ko.', 'Muling sabihin.', 'Uulitin ko ang tanong.', 'Uulitin ko muli ang tanong.'],
  ceb: ['Balikon nako.', 'Sa makausa pa.', 'Balikon nako ang pangutana.', 'Balikon nako usab ang pangutana.'],
};

const CACHE_DIR = path.join(process.cwd(), '.tts-cache');
const QUESTION_MAP = new Map(BIBLE_QUESTIONS.map((q) => [q.id, q]));

// Deduplicate simultaneous requests for the exact same text + voice so we only bill once.
const inFlight = new Map<string, Promise<{ buffer: Buffer; model: string }>>();

function readApiKeys(): string[] {
  const keys: string[] = [];
  const push = (raw: string | undefined) => {
    if (!raw) return;
    for (const part of raw.split(',')) {
      const key = part.trim();
      if (key && !keys.includes(key)) keys.push(key);
    }
  };
  push(process.env.GEMINI_VOICE_API_KEYS);
  push(process.env.GEMINI_VOICE_API_KEY);
  push(process.env.GEMINI_API_KEY);
  return keys;
}

function isAllowedVoice(v: string): v is AllowedVoice {
  return (ALLOWED_VOICES as readonly string[]).includes(v);
}

function normalizeLang(raw: string): AppLanguage {
  return raw === 'tl' || raw === 'ceb' ? raw : 'en';
}

function isPhraseId(raw: string): raw is PhraseId {
  return Object.prototype.hasOwnProperty.call(PHRASES, raw);
}

function buildCacheKey(model: string, voice: string, lang: string, spokenText: string): string {
  return createHash('sha256')
    .update(`${model}|${voice}|${lang}|${spokenText}`)
    .digest('hex');
}

async function ensureCacheDir(): Promise<void> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
}

async function readCachedWav(cacheKey: string): Promise<Buffer | null> {
  if (!/^[a-f0-9]{64}$/.test(cacheKey)) return null;
  try {
    const filePath = path.join(CACHE_DIR, `${cacheKey}.wav`);
    const buf = await fs.readFile(filePath);
    return buf.length > 44 ? buf : null;
  } catch {
    return null;
  }
}

async function readAnyCachedWav(
  voice: string,
  lang: string,
  spokenText: string,
): Promise<Buffer | null> {
  for (const model of TTS_MODELS) {
    const cached = await readCachedWav(buildCacheKey(model, voice, lang, spokenText));
    if (cached) return cached;
  }
  return null;
}

async function writeCachedWav(cacheKey: string, wavBuffer: Buffer): Promise<void> {
  if (!/^[a-f0-9]{64}$/.test(cacheKey)) return;
  await ensureCacheDir();
  const target = path.join(CACHE_DIR, `${cacheKey}.wav`);
  const tmp = path.join(CACHE_DIR, `${cacheKey}.${process.pid}.${Date.now()}.tmp`);
  await fs.writeFile(tmp, wavBuffer);
  await fs.rename(tmp, target);
}

async function countCachedFiles(): Promise<number> {
  try {
    const files = await fs.readdir(CACHE_DIR);
    return files.filter((f) => f.endsWith('.wav')).length;
  } catch {
    return 0;
  }
}

// Gemini TTS can return raw PCM (audio/L16). Wrap it in a WAV header so browsers can play it.
function wrapPcmAsWav(pcm: Buffer, mimeType: string): Buffer {
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const channelsMatch = /channels=(\d+)/i.exec(mimeType);
  const channels = channelsMatch ? Number(channelsMatch[1]) : 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

class QuotaError extends Error {}

async function generateSpeech(
  spokenText: string,
  voice: AllowedVoice,
  keys: string[],
): Promise<{ buffer: Buffer; model: string }> {
  let lastError: unknown = null;
  for (const model of TTS_MODELS) {
    for (const apiKey of keys) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          apiVersion: 'v1beta',
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const response = await ai.models.generateContent({
          model,
          contents: spokenText,
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        });

        const part = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        const data = part?.inlineData?.data;
        const mimeType = part?.inlineData?.mimeType ?? 'audio/wav';
        if (!data) throw new Error('No audio data returned by Gemini TTS.');

        const raw = Buffer.from(data, 'base64');
        const isPcm = /l16|pcm/i.test(mimeType) && !/wav/i.test(mimeType);
        const wavBuffer = isPcm ? wrapPcmAsWav(raw, mimeType) : raw;
        if (wavBuffer.length <= 44) throw new Error('Received empty audio clip from Gemini TTS.');
        return { buffer: wavBuffer, model };
      } catch (err) {
        lastError = err;
        // A rejected key or exhausted model quota: try the next option.
      }
    }
  }
  const message = lastError instanceof Error ? lastError.message : '';
  if (/429|quota|resource_exhausted/i.test(message)) {
    throw new QuotaError(message);
  }
  throw lastError instanceof Error ? lastError : new Error('Unable to generate speech.');
}

async function generateAndCacheSpeech(
  voice: AllowedVoice,
  lang: string,
  spokenText: string,
  keys: string[],
): Promise<Buffer> {
  const flightKey = `${voice}|${lang}|${spokenText}`;
  const existingPromise = inFlight.get(flightKey);
  if (existingPromise) return (await existingPromise).buffer;

  const task = (async () => {
    const { buffer, model } = await generateSpeech(spokenText, voice, keys);
    await writeCachedWav(buildCacheKey(model, voice, lang, spokenText), buffer);
    return { buffer, model };
  })();

  inFlight.set(flightKey, task);
  try {
    return (await task).buffer;
  } finally {
    inFlight.delete(flightKey);
  }
}

function wavResponse(wavBuffer: Buffer, cacheStatus: 'HIT' | 'MISS'): NextResponse {
  return new NextResponse(new Uint8Array(wavBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'audio/wav',
      'Content-Length': String(wavBuffer.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-TTS-Cache': cacheStatus,
    },
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const keys = readApiKeys();

  if (searchParams.get('mode') === 'status') {
    const cachedCount = await countCachedFiles();
    return NextResponse.json({
      configured: keys.length > 0,
      cachedCount,
      model: TTS_MODEL,
      models: TTS_MODELS,
      voices: ALLOWED_VOICES,
    });
  }

  const questionId = (searchParams.get('questionId') ?? '').trim();
  const phraseParam = (searchParams.get('phrase') ?? '').trim();
  const rawVoice = (searchParams.get('voice') ?? 'Kore').trim();
  const voice: AllowedVoice = isAllowedVoice(rawVoice) ? rawVoice : 'Kore';
  const lang = normalizeLang((searchParams.get('lang') ?? 'en').trim());
  const withNextPhrase = searchParams.get('prefix') === 'next';

  let spokenText = '';
  if (phraseParam === 'repeat-question') {
    const options = REPEAT_PHRASES[lang] ?? REPEAT_PHRASES.en;
    const rawVariant = Number.parseInt(searchParams.get('variant') ?? '0', 10);
    const variant = Number.isFinite(rawVariant)
      ? Math.min(Math.max(rawVariant, 0), options.length - 1)
      : 0;
    spokenText = options[variant];
  } else if (phraseParam) {
    if (!isPhraseId(phraseParam)) {
      return NextResponse.json({ error: 'Unknown narration phrase.' }, { status: 400 });
    }
    spokenText = PHRASES[phraseParam][lang];
  } else {
    const question = QUESTION_MAP.get(questionId);
    if (!question) {
      return NextResponse.json(
        { error: 'Unknown question ID. Narration is limited to quiz bank questions.' },
        { status: 400 },
      );
    }
    const localized = getLocalizedQuestion(question, lang);
    const prefix = withNextPhrase ? `${PHRASES['next-question'][lang]} ` : '';
    spokenText = `${prefix}${localized.question}`.trim();
  }

  // 1. Check persistent server-side disk cache first (zero API credits!)
  const cached = await readAnyCachedWav(voice, lang, spokenText);
  if (cached) {
    return wavResponse(cached, 'HIT');
  }

  // 2. Ensure a server-side Gemini key is configured before calling upstream
  if (keys.length === 0) {
    return NextResponse.json(
      {
        error:
          'Voice narration key is not configured yet. Please add GEMINI_VOICE_API_KEY (or GEMINI_API_KEY) to .env.local.',
      },
      { status: 503 },
    );
  }

  // 3. Generate once, persist atomically to disk, and return WAV bytes
  try {
    const wavBuffer = await generateAndCacheSpeech(voice, lang, spokenText, keys);
    return wavResponse(wavBuffer, 'MISS');
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate question narration.';
    const lower = message.toLowerCase();
    const status =
      err instanceof QuotaError ||
      lower.includes('429') ||
      lower.includes('quota') ||
      lower.includes('resource_exhausted')
        ? 429
        : lower.includes('403') || lower.includes('api_key') || lower.includes('permission')
          ? 403
          : 500;
    const friendly =
      status === 429
        ? 'Voice narration quota reached. Please check your Gemini API plan or try again shortly.'
        : status === 403
          ? 'Voice narration API key was rejected. Please verify your key in .env.local.'
          : 'Could not generate voice narration right now. Please try again.';
    return NextResponse.json({ error: friendly }, { status });
  }
}
