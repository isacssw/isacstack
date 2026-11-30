// Speaks src/voice.ts LINES with Kokoro (kokoro-onnx, run through uv) into public/audio/vo/<beat>.wav, then prints each
// line's length against the room left in its beat. The model is shared with the explainer-video skill
// (~/.cache/explainer-video/kokoro, or EXPLAINER_KOKORO_DIR) and downloaded once if missing. Kokoro and its voices are
// Apache-2.0.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SLOTS, FPS } from '../src/timing.ts';
import { LINES, VOICE } from '../src/voice.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'audio', 'vo');
const models = process.env.EXPLAINER_KOKORO_DIR ?? join(homedir(), '.cache', 'explainer-video', 'kokoro');
const MODEL_URLS = {
  'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
  'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
};

if (spawnSync('uv', ['--version']).status !== 0) throw new Error('uv is required for the voiceover (https://docs.astral.sh/uv/)');
mkdirSync(models, { recursive: true });
for (const [name, url] of Object.entries(MODEL_URLS)) {
  const target = join(models, name);
  if (existsSync(target)) continue;
  console.log(`voice: downloading ${name} (one time)`);
  execFileSync('curl', ['-fL', '--retry', '2', '-o', target, url], { stdio: 'inherit' });
}

const tmp = mkdtempSync(join(tmpdir(), 'launch-vo-'));
mkdirSync(out, { recursive: true });
let over = 0;
for (const slot of SLOTS) {
  const line = LINES[slot.id];
  const src = join(tmp, `${slot.id}.json`);
  const raw = join(tmp, `${slot.id}.wav`);
  const wav = join(out, `${slot.id}.wav`);
  writeFileSync(src, JSON.stringify([line.text]));
  execFileSync('uv', ['run', '--quiet', '--no-project', '--python', '3.12', '--with', 'kokoro-onnx==0.6.1', '--with', 'soundfile',
    'python', '-I', join(root, 'scripts', 'speak.py'), models, VOICE.voice, VOICE.lang, String(VOICE.speed), '0', src, raw], { stdio: 'inherit' });
  // Peak-normalize each line to -1 dBFS so the voice sits on top of the bed.
  const detect = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const peak = Number(/max_volume: (-?[\d.]+) dB/.exec(detect)?.[1] ?? 0);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', `volume=${(-1 - peak).toFixed(2)}dB`, wav]);
  const len = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString());
  const room = slot.len / FPS - line.at;
  if (len > room) over++;
  console.log(`${slot.id.padEnd(10)} ${len.toFixed(2)} s of ${room.toFixed(2)} s${len > room ? '  ← runs over the beat' : ''}`);
}
rmSync(tmp, { recursive: true, force: true });
if (over) console.log(`voice: ${over} line(s) run over their beat. Shorten them or lengthen the beat.`);
