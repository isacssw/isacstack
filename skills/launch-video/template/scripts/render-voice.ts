// The voiceover cuts: makes the music and the voice, then renders <slug>-launch-vo.mp4, -vo-square.mp4 and -vo-vertical.mp4.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] ?? join(root, 'out'));
const { slug } = JSON.parse(readFileSync(join(root, 'brand.json'), 'utf8')) as { slug: string };
mkdirSync(out, { recursive: true });

execFileSync(process.execPath, [join(root, 'scripts', 'make-audio.ts')], { stdio: 'inherit' });
execFileSync(process.execPath, [join(root, 'scripts', 'make-voice.ts')], { stdio: 'inherit' });

const video = ['--codec=h264', '--crf=20', '--pixel-format=yuv420p', '--audio-codec=aac', '--audio-bitrate=192k', '--log=error'];
const cuts = [['LaunchVO', `${slug}-launch-vo.mp4`], ['LaunchVOSquare', `${slug}-launch-vo-square.mp4`], ['LaunchVOVertical', `${slug}-launch-vo-vertical.mp4`]] as const;
for (const [id, file] of cuts) {
  const raw = join(out, `raw-${file}`);
  execFileSync(join(root, 'node_modules', '.bin', 'remotion'), ['render', 'src/index.ts', id, raw, ...video], { cwd: root, stdio: 'inherit' });
  // Voice, bed and effects summed can peak over 0 dBFS, and the lines alone sit too quiet: master the mix to -14 LUFS,
  // -1.5 dBTP. The picture is copied as is.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', join(out, file)]);
  rmSync(raw);
  console.log(`${join(out, file)}  ${(statSync(join(out, file)).size / 1e6).toFixed(1)} MB`);
}
