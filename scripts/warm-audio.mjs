// Pre-generate built-in narration clips for every quiz question and the
// "Next question" phrase. Clips are saved to .tts-cache (server disk cache).
// Usage: node scripts/warm-audio.mjs [langs=en,tl,ceb] [voices=Charon] [base=http://localhost:3016] [concurrency=2] [force=0|1]
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const v = m[2].trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
    if (!process.env[m[1]]) process.env[m[1]] = v;
  }
}

loadEnvLocal();

const args = process.argv.slice(2);
const arg = (name, fallback) => args.find((a) => a.startsWith(`${name}=`))?.split('=')[1] ?? fallback;
const langs = arg('langs', 'en,tl,ceb').split(',').filter(Boolean);
const voices = arg('voices', 'Charon').split(',').filter(Boolean);
const base = arg('base', process.env.APP_URL || 'http://localhost:3016');
const concurrency = Math.max(1, Number(arg('concurrency', '2')) || 2);
const force = arg('force', '0') === '1';

const questionsSrc = fs.readFileSync('lib/questions.ts', 'utf8');
const ids = [...questionsSrc.matchAll(/^\s*id: '([^']+)'/gm)].map((m) => m[1]);
// "next-question" intro phrase. Questions are read twice from the same clip.
const PHRASES = [{ phrase: 'next-question' }];

const jobs = [];
for (const lang of langs) {
  for (const voice of voices) {
    for (const phrase of PHRASES) jobs.push({ ...phrase, lang, voice });
    for (const id of ids) jobs.push({ questionId: id, lang, voice });
  }
}
console.log(`Warming ${jobs.length} clips (${ids.length} questions x ${langs.length} langs x ${voices.length} voices). Base: ${base}`);

async function runJob(job) {
  // [force=1] makes the server skip old clips, so every clip uses the current prompt and voice.
  const qs = new URLSearchParams(force ? { ...job, force: '1' } : job);
  const res = await fetch(`${base}/api/tts?${qs.toString()}`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} ${body.slice(0, 120)}`);
  }
  await res.arrayBuffer();
  return res.headers.get('X-TTS-Cache');
}

let next = 0;
let done = 0;
let failed = 0;
let quotaStreak = 0;
let stop = false;

async function worker() {
  while (!stop && next < jobs.length) {
    const job = jobs[next++];
    const label = job.questionId || job.phrase;
    try {
      const cache = await runJob(job);
      done += 1;
      quotaStreak = 0;
      if (done % 5 === 0 || done === jobs.length) {
        console.log(`... ${done} ok / ${jobs.length} (last: ${label}, ${job.lang}, ${cache}) failed=${failed}`);
      }
    } catch (e) {
      failed += 1;
      console.error(`FAIL ${label} (${job.lang}): ${e.message}`);
      if (/429|quota/i.test(e.message)) {
        quotaStreak += 1;
        if (quotaStreak >= 3) {
          stop = true;
          console.log('Daily quota reached for all models. Stopping. Remaining clips will use the browser voice.');
          break;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));
console.log(`Done. Generated ${done} clips, ${failed} failed.`);
