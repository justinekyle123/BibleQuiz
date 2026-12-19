import { GoogleGenAI } from '@google/genai';
import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { BIBLE_QUESTIONS } from '@/lib/questions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const ALLOWED_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;
type AllowedVoice = (typeof ALLOWED_VOICES)[number];

const VOICE_STYLE_HINTS: Record<AllowedVoice, string> = {
  Kore: 'Warm, clear, encouraging Bible quiz narrator with crisp pacing',
  Puck: 'Friendly, lively, upbeat trivia game host with clear diction',
  Charon: 'Deep, calm, authoritative Scripture reader with measured pacing',
  Fenrir: 'Bold, engaging storyteller voice with clear emphasis on the question',
  Zephyr: 'Gentle, articulate, serene narrator with natural pauses',
};

const CACHE_DIR = path.join(process.cwd(), '.tts-cache');
const QUESTION_MAP = new Map(BIBLE_QUESTIONS.map((q) => [q.id, q]));

// Dedicated v1beta audio client at module scope (TTS requires v1beta).
const apiKey = process.env.GEMINI_VOICE_API_KEY || process.env.GEMINI_API_KEY;
const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Deduplicate simultaneous requests for the exact same question + voice so we only bill once.
const inFlight = new Map<string, Promise<Buffer>>();

function isAllowedVoice(v: string): v is AllowedVoice {
  return (ALLOWED_VOICES as readonly string[]).includes(v);
}

function buildCacheKey(questionId: string, voice: AllowedVoice, spokenText: string): string {
  return createHash('sha256')
    .update(`${TTS_MODEL}|${voice}|${questionId}|${spokenText}`)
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

async function generateAndCacheSpeech(
  cacheKey: string,
  spokenText: string,
  voice: AllowedVoice,
): Promise<Buffer> {
  const existingPromise = inFlight.get(cacheKey);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const interaction = await audioAi.interactions.create({
      model: TTS_MODEL,
      input: [
        {
          type: 'text',
          text: spokenText,
          annotations: [
            {
              type: 'speech_metadata',
              style: VOICE_STYLE_HINTS[voice],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      throw new Error('No audio data returned by Gemini TTS.');
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    if (wavBuffer.length <= 44) {
      throw new Error('Received empty audio clip from Gemini TTS.');
    }

    await writeCachedWav(cacheKey, wavBuffer);
    return wavBuffer;
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(cacheKey);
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

  if (searchParams.get('mode') === 'status') {
    const cachedCount = await countCachedFiles();
    return NextResponse.json({
      configured: Boolean(process.env.GEMINI_VOICE_API_KEY || process.env.GEMINI_API_KEY),
      cachedCount,
      model: TTS_MODEL,
      voices: ALLOWED_VOICES,
    });
  }

  const questionId = (searchParams.get('questionId') ?? '').trim();
  const rawVoice = (searchParams.get('voice') ?? 'Kore').trim();
  const voice: AllowedVoice = isAllowedVoice(rawVoice) ? rawVoice : 'Kore';

  const question = QUESTION_MAP.get(questionId);
  if (!question) {
    return NextResponse.json(
      { error: 'Unknown question ID. Narration is limited to quiz bank questions.' },
      { status: 400 },
    );
  }

  const spokenText = question.question.trim();
  const cacheKey = buildCacheKey(question.id, voice, spokenText);

  // 1. Check persistent server-side disk cache first (zero API credits!)
  const cached = await readCachedWav(cacheKey);
  if (cached) {
    return wavResponse(cached, 'HIT');
  }

  // 2. Ensure a server-side Gemini key is configured before calling upstream
  if (!process.env.GEMINI_VOICE_API_KEY && !process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error:
          'Voice narration key is not configured yet. Please add GEMINI_VOICE_API_KEY (or GEMINI_API_KEY) in Settings > Secrets.',
      },
      { status: 503 },
    );
  }

  // 3. Generate once, persist atomically to disk, and return WAV bytes
  try {
    const wavBuffer = await generateAndCacheSpeech(cacheKey, spokenText, voice);
    return wavResponse(wavBuffer, 'MISS');
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate question narration.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')
        ? 429
        : lower.includes('403') || lower.includes('api_key') || lower.includes('permission')
          ? 403
          : 500;
    const friendly =
      status === 429
        ? 'Voice narration quota reached. Please check your Gemini API plan or try again shortly.'
        : status === 403
          ? 'Voice narration API key was rejected. Please verify your key in Settings > Secrets.'
          : 'Could not generate voice narration right now. Please try again.';
    return NextResponse.json({ error: friendly }, { status });
  }
}
