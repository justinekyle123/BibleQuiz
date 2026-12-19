'use client';

export type NarratorVoiceId = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface NarratorVoiceMeta {
  id: NarratorVoiceId;
  label: string;
  tone: string;
}

export const NARRATOR_VOICES: NarratorVoiceMeta[] = [
  { id: 'Kore', label: 'Kore', tone: 'Warm & clear guide' },
  { id: 'Charon', label: 'Charon', tone: 'Deep Scripture reader' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Calm storyteller' },
  { id: 'Puck', label: 'Puck', tone: 'Lively quiz host' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Bold narrator' },
];

export type NarrationLang = 'en' | 'tl' | 'ceb';
export type NarrationPhraseId = 'next-question';

const NARRATOR_ENABLED_KEY = 'selahquest_narrator_v1';
const NARRATOR_VOICE_KEY = 'selahquest_narrator_voice_v1';
const BROWSER_CACHE_NAME = 'selahquest-tts-v1';

const memoryUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

function isValidVoice(val: string | null): val is NarratorVoiceId {
  return NARRATOR_VOICES.some((v) => v.id === val);
}

export function getNarratorEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(NARRATOR_ENABLED_KEY);
    if (val === '0') return false;
    if (val === '1') return true;
    return true;
  } catch {
    return true;
  }
}

export function setNarratorEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NARRATOR_ENABLED_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function getNarratorVoice(): NarratorVoiceId {
  if (typeof window === 'undefined') return 'Kore';
  try {
    const val = window.localStorage.getItem(NARRATOR_VOICE_KEY);
    return isValidVoice(val) ? val : 'Kore';
  } catch {
    return 'Kore';
  }
}

export function setNarratorVoice(voice: NarratorVoiceId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NARRATOR_VOICE_KEY, voice);
  } catch {
    // ignore storage errors
  }
}

export function stopNarration(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export const NARRATION_PHRASES: Record<NarrationPhraseId, Record<NarrationLang, string>> = {
  'next-question': {
    en: 'Next question.',
    tl: 'Susunod na tanong.',
    ceb: 'Sunod nga pangutana.',
  },
};

export function getPhraseText(phrase: NarrationPhraseId, lang: NarrationLang): string {
  return NARRATION_PHRASES[phrase]?.[lang] ?? NARRATION_PHRASES[phrase]?.en ?? '';
}

// The narrator rolls one of these before it reads a question a second time.
export const NARRATION_REPEAT_PHRASES: Record<NarrationLang, string[]> = {
  en: ['Let me repeat.', 'Once again.', 'I will repeat.', "I'll repeat the question."],
  tl: ['Uulitin ko.', 'Muling sabihin.', 'Uulitin ko ang tanong.', 'Uulitin ko muli ang tanong.'],
  ceb: ['Balikon nako.', 'Sa makausa pa.', 'Balikon nako ang pangutana.', 'Balikon nako usab ang pangutana.'],
};

export const REPEAT_PHRASE_COUNT = 4;

export function getRepeatPhraseText(lang: NarrationLang, variant: number): string {
  const options = NARRATION_REPEAT_PHRASES[lang] ?? NARRATION_REPEAT_PHRASES.en;
  return options[Math.min(Math.max(variant, 0), options.length - 1)] ?? options[0];
}

export function rollRepeatPhraseVariant(): number {
  return Math.floor(Math.random() * REPEAT_PHRASE_COUNT);
}

// Free browser voice fallback (used when the Gemini TTS quota is reached).
export async function speakTextWithBrowser(
  text: string,
  lang: NarrationLang = 'en',
): Promise<'ended' | 'unsupported'> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    return 'unsupported';
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: 'ended' | 'unsupported') => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langTag = lang === 'tl' || lang === 'ceb' ? 'fil-PH' : 'en-US';
      utterance.lang = langTag;
      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === 'en' ? 'en' : 'fil';
      const match =
        voices.find((v) => v.lang?.toLowerCase().startsWith(prefix)) ??
        voices.find((v) => v.lang?.toLowerCase().startsWith(lang === 'en' ? 'en' : 'tl'));
      if (match) utterance.voice = match;
      utterance.rate = 0.98;
      utterance.onend = () => finish('ended');
      utterance.onerror = () => finish('ended');
      window.speechSynthesis.speak(utterance);
      // Safety timeout in case the browser never fires onend.
      window.setTimeout(() => finish('ended'), Math.max(5000, text.length * 120));
    } catch {
      finish('unsupported');
    }
  });
}

export async function getBrowserCachedClipCount(): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return memoryUrlCache.size;
  try {
    const cache = await window.caches.open(BROWSER_CACHE_NAME);
    const keys = await cache.keys();
    return keys.length;
  } catch {
    return memoryUrlCache.size;
  }
}

export interface FetchNarrationResult {
  objectUrl: string;
  source: 'local-cache' | 'server-cache' | 'generated';
}

async function fetchClip(url: string): Promise<FetchNarrationResult> {
  // 1. Instant in-memory ObjectURL cache
  const memUrl = memoryUrlCache.get(url);
  if (memUrl) {
    return { objectUrl: memUrl, source: 'local-cache' };
  }

  // 2. Persistent browser Cache API (survives page reloads with zero network/credits)
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(BROWSER_CACHE_NAME);
      const cachedResp = await cache.match(url);
      if (cachedResp) {
        const blob = await cachedResp.blob();
        const objectUrl = URL.createObjectURL(blob);
        memoryUrlCache.set(url, objectUrl);
        return { objectUrl, source: 'local-cache' };
      }
    } catch {
      // fall through to network
    }
  }

  // 3. Request server route (serves disk-cached WAV if generated before, or generates once & saves)
  const resp = await fetch(url, { method: 'GET' });
  if (!resp.ok) {
    let errMsg = 'Could not load voice narration.';
    try {
      const json = (await resp.json()) as { error?: string };
      if (json.error) errMsg = json.error;
    } catch {
      // keep fallback message
    }
    throw new Error(errMsg);
  }

  const serverHit = resp.headers.get('X-TTS-Cache') === 'HIT';
  const cloneForCache = resp.clone();
  const blob = await resp.blob();

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(BROWSER_CACHE_NAME);
      await cache.put(url, cloneForCache);
    } catch {
      // ignore quota/private-mode cache errors
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  memoryUrlCache.set(url, objectUrl);
  return {
    objectUrl,
    source: serverHit ? 'server-cache' : 'generated',
  };
}

export async function fetchQuestionNarration(
  questionId: string,
  voice: NarratorVoiceId,
  lang: NarrationLang = 'en',
): Promise<FetchNarrationResult> {
  const params = new URLSearchParams({ questionId, voice, lang });
  return fetchClip(`/api/tts?${params.toString()}`);
}

export async function fetchPhraseNarration(
  phrase: NarrationPhraseId,
  voice: NarratorVoiceId,
  lang: NarrationLang = 'en',
): Promise<FetchNarrationResult> {
  const params = new URLSearchParams({ phrase, voice, lang });
  return fetchClip(`/api/tts?${params.toString()}`);
}

export async function fetchRepeatPhraseNarration(
  voice: NarratorVoiceId,
  lang: NarrationLang = 'en',
  variant: number,
): Promise<FetchNarrationResult> {
  const params = new URLSearchParams({
    phrase: 'repeat-question',
    variant: String(variant),
    voice,
    lang,
  });
  return fetchClip(`/api/tts?${params.toString()}`);
}

export async function playNarrationUrl(
  objectUrl: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onAutoplayBlocked?: () => void;
  },
): Promise<void> {
  stopNarration();
  const audio = new Audio(objectUrl);
  audio.preload = 'auto';
  activeAudio = audio;

  audio.onended = () => {
    if (activeAudio === audio) activeAudio = null;
    callbacks?.onEnd?.();
  };
  audio.onerror = () => {
    if (activeAudio === audio) activeAudio = null;
    callbacks?.onEnd?.();
  };

  try {
    await audio.play();
    callbacks?.onStart?.();
  } catch {
    if (activeAudio === audio) activeAudio = null;
    callbacks?.onAutoplayBlocked?.();
  }
}

export async function playNarrationToEnd(objectUrl: string): Promise<'ended' | 'blocked'> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (result: 'ended' | 'blocked') => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    void playNarrationUrl(objectUrl, {
      onEnd: () => done('ended'),
      onAutoplayBlocked: () => done('blocked'),
    });
  });
}
