import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOTAL_FRAMES } from '../src/timing.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] ?? join(root, 'out'));
const { slug } = JSON.parse(readFileSync(join(root, 'brand.json'), 'utf8')) as { slug: string };
mkdirSync(out, { recursive: true });

const remotion = (args: string[]): void => {
  execFileSync(join(root, 'node_modules', '.bin', 'remotion'), args, { cwd: root, stdio: 'inherit' });
};

execFileSync(process.execPath, [join(root, 'scripts', 'make-audio.ts')], { stdio: 'inherit' });

const video = ['--codec=h264', '--crf=20', '--pixel-format=yuv420p', '--audio-codec=aac', '--audio-bitrate=192k', '--log=error'];
const files = [`${slug}-launch.mp4`, `${slug}-launch-square.mp4`, `${slug}-launch-vertical.mp4`, `${slug}-launch-poster.png`];
remotion(['render', 'src/index.ts', 'Launch', join(out, files[0]!), ...video]);
remotion(['render', 'src/index.ts', 'LaunchSquare', join(out, files[1]!), ...video]);
remotion(['render', 'src/index.ts', 'LaunchVertical', join(out, files[2]!), ...video]);
remotion(['still', 'src/index.ts', 'Launch', join(out, files[3]!), `--frame=${TOTAL_FRAMES - 45}`, '--log=error']);

for (const f of files) console.log(`${join(out, f)}  ${(statSync(join(out, f)).size / 1e6).toFixed(1)} MB`);
