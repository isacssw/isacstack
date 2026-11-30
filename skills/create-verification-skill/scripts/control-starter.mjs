#!/usr/bin/env node
// Starter control CLI for a generated verify-<app> skill.
//
// Copy to .agents/skills/verify-<app>/control-<app>.mjs, fill in the APP block
// from what the repo interview found, delete what the app does not use, and run
// every command once before handing the skill over.
//
// Needs `playwright` (and `electron` for Electron apps) in the repo's
// devDependencies, plus ffmpeg on PATH only for CDP video.
//
// Commands:
//   launch                      start the app (and its services) for this run
//   doctor [--pre]              is this instance worth driving? --pre runs before launch
//   drive <journey.mjs> [--label before|after|<name>]
//                               run one journey with video; prints PASS, FAIL or INCONCLUSIVE
//   screenshot [path-or-url]    one PNG of the app into the run folder
//   snapshot [path-or-url]      ARIA snapshot of the app into the run folder
//   info                        run id, run folder, pids, ports
//   cleanup                     stop what this run started; evidence stays
//
// Run output always goes to /tmp/<repo>-<run-id>/. Nothing here writes inside the repo.

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// APP: fill this in from the repo. Every value must come from the interview.
// ---------------------------------------------------------------------------
const APP = {
  name: 'app',
  kind: 'web', // 'web' | 'electron'

  // Services this run starts. For web: the dev server. For Electron: anything
  // the renderer needs (a dev server, a local API). Empty array if none.
  services: [
    // { name: 'web', cmd: 'npm', args: ['run', 'dev', '--', '--port', '5173'], port: 5173, readyUrl: 'http://127.0.0.1:5173/' },
  ],

  // Web only: where the user starts.
  baseUrl: 'http://127.0.0.1:5173',

  electron: {
    // '_electron': Playwright launches Electron itself (native video). Preferred.
    // 'cdp': attach to an Electron started by `launch` with a debug port
    //        (use when the app only starts through its own script). Video via CDP screencast.
    mode: '_electron',
    main: '.', // entry passed to Electron: a folder with package.json "main", or a main.js
    args: [],
    cdpPort: 9333,
    // 'cdp' mode only: how `launch` starts Electron with the debug port.
    // { cmd: 'npx', args: ['electron', '.', '--remote-debugging-port=9333'] }
    start: null,
  },

  // Env files the app needs. Doctor requires each to exist and be git-ignored.
  envFiles: [
    // '.env.local',
  ],

  // Extra env for the app and services. Use a per-run data dir so runs never share state.
  env: (run) => ({
    // APP_DATA_DIR: path.join(run.dir, 'data'),
  }),

  // Is the data ready? Return { ok, detail }. Seed or migrate in `seed` below, check here.
  dataCheck: async (_run) => ({ ok: true, detail: 'no data check configured' }),

  // Optional: seed or migrate before the first drive. Runs at the end of `launch`.
  seed: async (_run) => {},

  // Build freshness. Return the revision the running app was built from, or null
  // if the app cannot report it. Doctor then falls back to the process-cwd check.
  buildRevision: async (_run) => null,

  // Built app (for example an Electron bundle) to compare against source edits.
  // Doctor flags STALE BUILD when any source file is newer than the bundle.
  bundle: null, // 'out/main/index.js'
  sourceDirs: ['src'],

  viewport: { width: 1280, height: 800 },
};
// ---------------------------------------------------------------------------

const REPO = gitIn(process.cwd(), ['rev-parse', '--show-toplevel']) || process.cwd();
const REPO_NAME = path.basename(REPO);
const LATEST = `/tmp/${REPO_NAME}-latest-run`;

function gitIn(cwd, args) {
  try { return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return null; }
}
function git(args) { return gitIn(REPO, args); }

function runInfo({ create = false } = {}) {
  let id = process.env.RUN_ID;
  if (!id && !create && fs.existsSync(LATEST)) id = fs.readFileSync(LATEST, 'utf8').trim();
  if (!id) id = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
  const dir = `/tmp/${REPO_NAME}-${id}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LATEST, id);
  const stateFile = path.join(dir, 'state.json');
  const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { pids: [] };
  return { id, dir, stateFile, state, save() { fs.writeFileSync(stateFile, JSON.stringify(state, null, 2)); } };
}

function portPids(port) {
  try { return execFileSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8' }).split('\n').filter(Boolean).map(Number); }
  catch { return []; }
}
function pidCwd(pid) {
  try {
    const out = execFileSync('lsof', ['-a', '-p', String(pid), '-d', 'cwd', '-Fn'], { encoding: 'utf8' });
    return out.split('\n').find((l) => l.startsWith('n'))?.slice(1) ?? null;
  } catch { return null; }
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }

async function waitFor(url, ms = 120000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url); if (r.status < 500) return true; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function startDetached(run, name, cmd, args) {
  const log = fs.openSync(path.join(run.dir, `${name}.log`), 'a');
  const child = spawn(cmd, args, {
    cwd: REPO, detached: true, stdio: ['ignore', log, log],
    env: { ...process.env, ...APP.env(run) },
  });
  child.unref();
  run.state.pids.push({ name, pid: child.pid });
  run.save();
  return child.pid;
}

// ---------------------------------------------------------------------------
// doctor
// ---------------------------------------------------------------------------
async function doctor({ pre = false } = {}) {
  const run = runInfo();
  const rows = [];
  const add = (check, ok, detail) => rows.push({ check, ok, detail });

  // 1. Env files exist and git ignores them.
  for (const f of APP.envFiles) {
    const abs = path.join(REPO, f);
    if (!fs.existsSync(abs)) { add(`env ${f}`, false, 'missing'); continue; }
    let ignored = false;
    try { execFileSync('git', ['check-ignore', '-q', f], { cwd: REPO }); ignored = true; } catch {}
    const tracked = !!git(['ls-files', f]);
    add(`env ${f}`, ignored && !tracked, ignored && !tracked ? 'present, ignored' : 'NOT IGNORED or tracked by git');
  }

  // 2. Ports: free before launch, owned by this run after.
  const ours = new Set(run.state.pids.map((p) => p.pid));
  const ports = APP.services.map((s) => s.port).filter(Boolean);
  if (APP.kind === 'electron' && APP.electron.mode === 'cdp') ports.push(APP.electron.cdpPort);
  for (const port of ports) {
    const holders = portPids(port);
    if (pre) { add(`port ${port}`, holders.length === 0, holders.length ? `held by pid ${holders.join(',')}` : 'free'); continue; }
    if (!holders.length) { add(`port ${port}`, false, 'nothing listening'); continue; }
    // The listener is often a child of the pid we spawned; accept it when its cwd is this checkout.
    const mine = holders.some((pid) => ours.has(pid) || (pidCwd(pid) ?? '').startsWith(REPO));
    add(`port ${port}`, mine, mine ? `ours (pid ${holders.join(',')}, cwd in this checkout)` : `held by another process (pid ${holders.join(',')}, cwd ${holders.map(pidCwd).join(',')})`);
  }

  if (!pre) {
    // 3. Running build matches this checkout.
    const head = git(['rev-parse', 'HEAD']);
    const dirty = !!git(['status', '--porcelain', '--untracked-files=no']);
    const rev = await APP.buildRevision(run).catch(() => null);
    if (rev) add('build revision', rev === head, `running ${rev}, checkout ${head}${dirty ? ' (+ uncommitted edits)' : ''}`);
    if (APP.bundle) {
      const bundle = path.join(REPO, APP.bundle);
      if (!fs.existsSync(bundle)) add('bundle', false, `${APP.bundle} missing, build first`);
      else {
        const built = fs.statSync(bundle).mtimeMs;
        const newer = newestSource() > built;
        add('bundle', !newer, newer ? 'STALE BUILD: source edited after the bundle was built' : 'newer than source');
      }
    }
    for (const s of APP.services) {
      if (!s.readyUrl) continue;
      add(`ready ${s.name}`, await waitFor(s.readyUrl, 3000), s.readyUrl);
    }
    // 4. Data ready.
    const d = await APP.dataCheck(run).catch((e) => ({ ok: false, detail: String(e) }));
    add('data', d.ok, d.detail);
  }

  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.check}: ${r.detail}`);
  const ok = rows.every((r) => r.ok);
  console.log(ok ? 'doctor: ok' : 'doctor: NOT OK, fix before driving');
  console.log(`run: ${run.dir}`);
  return ok;
}

function newestSource() {
  let newest = 0;
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p); else newest = Math.max(newest, fs.statSync(p).mtimeMs);
    }
  };
  for (const d of APP.sourceDirs) walk(path.join(REPO, d));
  return newest;
}

// ---------------------------------------------------------------------------
// launch / cleanup
// ---------------------------------------------------------------------------
async function launch() {
  const run = runInfo({ create: !process.env.RUN_ID });
  if (!(await doctor({ pre: true }))) process.exit(1);
  for (const s of APP.services) {
    startDetached(run, s.name, s.cmd, s.args);
    if (s.readyUrl && !(await waitFor(s.readyUrl))) {
      console.error(`${s.name} not ready at ${s.readyUrl}; see ${run.dir}/${s.name}.log`);
      process.exit(1);
    }
  }
  if (APP.kind === 'electron' && APP.electron.mode === 'cdp') {
    const { cmd, args } = APP.electron.start;
    startDetached(run, 'electron', cmd, args);
    if (!(await waitFor(`http://127.0.0.1:${APP.electron.cdpPort}/json/version`))) {
      console.error(`Electron debug port ${APP.electron.cdpPort} never opened; see ${run.dir}/electron.log`);
      process.exit(1);
    }
  }
  await APP.seed(run);
  console.log(`launched. export RUN_ID=${run.id}`);
  console.log(`run: ${run.dir}`);
}

function cleanup() {
  const run = runInfo();
  for (const { name, pid } of run.state.pids) {
    // Kill the process group we started, never by name.
    try { process.kill(-pid, 'SIGTERM'); } catch {}
    try { process.kill(pid, 'SIGTERM'); } catch {}
    console.log(`stopped ${name} (pid ${pid})`);
  }
  run.state.pids = [];
  run.save();
  const left = fs.readdirSync(run.dir).filter((f) => f !== 'state.json');
  console.log(`evidence kept in ${run.dir} (${left.length} entries)`);
}

// ---------------------------------------------------------------------------
// sessions: one page to drive, with video
// ---------------------------------------------------------------------------
async function openSession(run, { videoDir } = {}) {
  const pw = await import('playwright');
  if (APP.kind === 'web') {
    const browser = await pw.chromium.launch({ headless: process.env.HEADED ? false : true });
    const context = await browser.newContext({
      viewport: APP.viewport,
      ...(videoDir ? { recordVideo: { dir: videoDir, size: APP.viewport } } : {}),
    });
    const page = await context.newPage();
    await page.goto(APP.baseUrl);
    return { page, close: async () => { await context.close(); await browser.close(); } };
  }
  if (APP.electron.mode === '_electron') {
    const app = await pw._electron.launch({
      args: [APP.electron.main, ...APP.electron.args],
      cwd: REPO,
      env: { ...process.env, ...APP.env(run) },
      ...(videoDir ? { recordVideo: { dir: videoDir, size: APP.viewport } } : {}),
    });
    const page = await app.firstWindow();
    await page.waitForLoadState('domcontentloaded');
    return { page, electronApp: app, close: async () => { await app.close(); } };
  }
  // cdp: attach to the instance `launch` started. Do not close it, only disconnect.
  const browser = await pw.chromium.connectOverCDP(`http://127.0.0.1:${APP.electron.cdpPort}`);
  const page = browser.contexts()[0]?.pages()[0];
  if (!page) throw new Error('no window on the CDP endpoint');
  let stopVideo = async () => {};
  if (videoDir) stopVideo = await cdpScreencast(page, videoDir);
  return { page, close: async () => { await stopVideo(); await browser.close(); } };
}

// Video for an attached instance: CDP screencast frames, encoded with ffmpeg.
async function cdpScreencast(page, videoDir) {
  fs.mkdirSync(videoDir, { recursive: true });
  const framesDir = path.join(videoDir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  const session = await page.context().newCDPSession(page);
  const frames = [];
  session.on('Page.screencastFrame', async ({ data, sessionId }) => {
    const file = path.join(framesDir, `${String(frames.length).padStart(6, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, t: Date.now() / 1000 });
    await session.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 80 });
  return async () => {
    const stoppedAt = Date.now() / 1000;
    await session.send('Page.stopScreencast').catch(() => {});
    if (!frames.length) return;
    // Hold each frame for its real duration so the video keeps real timing.
    const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.04, ((frames[i + 1]?.t ?? stoppedAt) - f.t)).toFixed(3)}`).join('\n');
    const listFile = path.join(framesDir, 'list.txt');
    fs.writeFileSync(listFile, `${list}\nfile '${frames.at(-1).file}'\n`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
      '-vf', 'fps=25,scale=trunc(iw/2)*2:trunc(ih/2)*2', '-pix_fmt', 'yuv420p', path.join(videoDir, 'video.mp4')]);
    fs.rmSync(framesDir, { recursive: true, force: true });
  };
}

// ---------------------------------------------------------------------------
// drive: run a journey, collect assertions, decide PASS / FAIL / INCONCLUSIVE
// ---------------------------------------------------------------------------
async function drive(journeyPath, label) {
  if (!journeyPath) throw new Error('usage: drive <journey.mjs> [--label before|after]');
  const run = runInfo();
  const name = path.basename(journeyPath, path.extname(journeyPath));
  const outDir = path.join(run.dir, label ? `${name}-${label}` : name);
  fs.mkdirSync(outDir, { recursive: true });

  const results = [];
  const record = (status, msg, detail) => { results.push({ status, msg, detail }); console.log(`${status.padEnd(12)} ${msg}${detail ? ` (${detail})` : ''}`); };
  let step = 0;

  const session = await openSession(run, { videoDir: outDir });
  const { page } = session;
  const assert = {
    ok: (cond, msg, detail) => record(cond ? 'PASS' : 'FAIL', msg, detail),
    equal: (actual, expected, msg) => record(actual === expected ? 'PASS' : 'FAIL', msg, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`),
    // Waits for a locator to show. A timeout is a FAIL: the user would not see it either.
    visible: async (locator, msg, timeout = 10000) => {
      try { await locator.waitFor({ state: 'visible', timeout }); record('PASS', msg); }
      catch { record('FAIL', msg, `not visible after ${timeout}ms`); }
    },
    hidden: async (locator, msg, timeout = 10000) => {
      try { await locator.waitFor({ state: 'hidden', timeout }); record('PASS', msg); }
      catch { record('FAIL', msg, `still visible after ${timeout}ms`); }
    },
    // The check could not be made (missing precondition, flaky source). Never a pass.
    inconclusive: (msg, detail) => record('INCONCLUSIVE', msg, detail),
  };
  const shot = async (label2) => {
    step += 1;
    const file = path.join(outDir, `${String(step).padStart(2, '0')}-${label2}.png`);
    await page.screenshot({ path: file });
    return file;
  };
  const snapshot = async (label2) => {
    step += 1;
    const file = path.join(outDir, `${String(step).padStart(2, '0')}-${label2}.aria.yml`);
    fs.writeFileSync(file, await page.locator('body').ariaSnapshot());
    return file;
  };

  let error = null;
  try {
    const mod = await import(pathToFileURL(path.resolve(journeyPath)).href);
    await mod.default({ page, assert, shot, snapshot, run, outDir, electronApp: session.electronApp, log: (m) => console.log(`  ${m}`) });
  } catch (e) {
    error = e;
    record('INCONCLUSIVE', 'journey stopped early', String(e.message ?? e).split('\n')[0]);
    await shot('error').catch(() => {});
  } finally {
    // Hold the end state so the video shows it, not just the trigger.
    await page.waitForTimeout(1000).catch(() => {});
    await session.close().catch(() => {});
  }

  // Playwright names videos by hash; give the file a stable name.
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith('.webm') && f !== 'video.webm') fs.renameSync(path.join(outDir, f), path.join(outDir, 'video.webm'));
  }

  const verdict = results.some((r) => r.status === 'FAIL') ? 'FAIL'
    : (results.length === 0 || results.some((r) => r.status === 'INCONCLUSIVE')) ? 'INCONCLUSIVE'
    : 'PASS';
  const report = {
    journey: path.relative(REPO, path.resolve(journeyPath)), label: label ?? null, verdict,
    commit: git(['rev-parse', 'HEAD']), dirty: !!git(['status', '--porcelain', '--untracked-files=no']),
    at: new Date().toISOString(), results, error: error ? String(error.stack ?? error) : null,
    files: fs.readdirSync(outDir),
  };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`${verdict}  ${name}${label ? ` [${label}]` : ''}  evidence: ${outDir}`);
  return verdict;
}

async function oneShot(kind, target) {
  const run = runInfo();
  const session = await openSession(run);
  try {
    if (target) await session.page.goto(/^https?:/.test(target) ? target : new URL(target, APP.baseUrl).href);
    const stamp = Date.now();
    if (kind === 'screenshot') {
      const file = path.join(run.dir, `screenshot-${stamp}.png`);
      await session.page.screenshot({ path: file });
      console.log(file);
    } else {
      const file = path.join(run.dir, `snapshot-${stamp}.aria.yml`);
      fs.writeFileSync(file, await session.page.locator('body').ariaSnapshot());
      console.log(fs.readFileSync(file, 'utf8'));
      console.log(`saved: ${file}`);
    }
  } finally { await session.close(); }
}

function info() {
  const run = runInfo();
  console.log(JSON.stringify({
    repo: REPO, runId: run.id, runDir: run.dir, kind: APP.kind,
    pids: run.state.pids.map((p) => ({ ...p, alive: alive(p.pid) })),
    ports: APP.services.map((s) => ({ name: s.name, port: s.port, listeners: portPids(s.port) })),
  }, null, 2));
}

// ---------------------------------------------------------------------------
const [cmd, ...rest] = process.argv.slice(2);
const flag = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : undefined; };
const positional = rest.filter((a, i) => !a.startsWith('--') && rest[i - 1] !== '--label');

try {
  switch (cmd) {
    case 'launch': await launch(); break;
    case 'doctor': process.exitCode = (await doctor({ pre: rest.includes('--pre') })) ? 0 : 1; break;
    case 'drive': { const v = await drive(positional[0], flag('--label')); process.exitCode = v === 'PASS' ? 0 : v === 'FAIL' ? 1 : 2; break; }
    case 'screenshot': case 'snapshot': await oneShot(cmd, positional[0]); break;
    case 'info': info(); break;
    case 'cleanup': cleanup(); break;
    default:
      console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 20).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
      process.exitCode = cmd && cmd !== '--help' ? 1 : 0;
  }
} catch (e) {
  console.error(e.stack ?? e);
  process.exitCode = 1;
}
