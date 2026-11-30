# Generated skill template

The skeleton for `.agents/skills/verify-<app>/SKILL.md`. Replace every `<...>` with what the repo interview found, and delete any line that does not apply. A finished skill has no angle brackets left.

````markdown
---
name: verify-<app>
description: "Launch and drive <app> (<web app on Playwright | Electron app on Playwright _electron | Electron app over CDP>) to prove a change in the real app: doctor, before and after drives with video, PASS / FAIL / INCONCLUSIVE. Use when a task needs proof that <app> behaves as a user expects."
---

# Verify <app>

Drive <app> the way a user does and prove behavior with assertions and video. Every command runs from the repo root:

```bash
node .agents/skills/verify-<app>/control-<app>.mjs --help
```

Run output goes to `/tmp/<repo>-<run-id>/`. It is never committed. `RUN_ID` picks the run; without it, commands use the latest run.

## Launch

```bash
node .agents/skills/verify-<app>/control-<app>.mjs doctor --pre   # ports free, env files in place
node .agents/skills/verify-<app>/control-<app>.mjs launch         # prints: export RUN_ID=<id>
export RUN_ID=<id>
```

- Starts: <services and ports, for example `npm run dev` on 5173>.
- Ready when: <URL answers / window shows / log line>, with <seed data> loaded into a fresh data dir at `/tmp/<repo>-<run-id>/data`.
- Needs: <env files, accounts, local services>.
- Two instances side by side: <yes, ports derive from ... | no: never drive an instance this run did not start>.
- World per drive: <a scratch HOME at `/tmp/<repo>-<run-id>/home` seeded with <fake profiles, prefs>, its own `--user-data-dir`, a minimal env. The app never sees your real <profiles, prefs, Keychain> | none: drives use your real HOME, so <what they may touch>>.
- Network: <offline: every drive runs inside `sandbox-exec` (loopback and Unix sockets only) and prints `network from the app: refused (EPERM)`; a probe that gets through is INCONCLUSIVE. Fakes: <scripted CLI on PATH, local stub> | online: <what the app reaches>>.

## Doctor

```bash
node .agents/skills/verify-<app>/control-<app>.mjs doctor
```

Run first, and again whenever anything looks off. Every line must say `ok`:

- **Build matches checkout:** <how: reported revision vs `git rev-parse HEAD` | listener cwd is this checkout | bundle newer than source>.
- **Ports:** <ports> owned by this run.
- **Data ready:** <what the data check looks for>.
- **Env files:** <files> exist and git ignores them. Read key names only, never print values.

## Drive

```bash
node .agents/skills/verify-<app>/control-<app>.mjs drive .agents/skills/verify-<app>/journeys/<feature>.mjs --label before
node .agents/skills/verify-<app>/control-<app>.mjs drive .agents/skills/verify-<app>/journeys/<feature>.mjs --label after
node .agents/skills/verify-<app>/control-<app>.mjs snapshot [<route>]     # ARIA tree, to find handles
node .agents/skills/verify-<app>/control-<app>.mjs screenshot [<route>]
```

A journey is an ES module:

```js
export default async ({ page, assert, shot, snapshot, log }) => {
  await page.getByRole('<role>', { name: '<name>' }).click();
  await assert.visible(page.getByRole('<role>', { name: '<name>' }), '<what the user sees>');
  await shot('<state>');
};
```

- `assert.ok`, `assert.equal`, `assert.visible`, `assert.hidden` give PASS or FAIL. `assert.inconclusive` records a check that could not be made.
- Handles: <the repo's stable handles: ARIA names, `data-testid`, routes, chords>.
- Waits: on observable end states, never fixed sleeps. <streaming, debounce or animation notes>.
- One-off journeys for a single task go in the run folder. Promote one into `journeys/` when it proves useful again.
- Feature recipes: [`references/features/`](references/features/). Read the file for the area under test and drive every entry point it lists that the change can affect.

## Evidence

Each drive writes `/tmp/<repo>-<run-id>/<journey>-<label>/` with <`video.webm` (web, native) | `video.mp4` (Electron: a screenshot every 250 ms, since Playwright's recordVideo blanks or stalls Electron windows)>, numbered screenshots, ARIA snapshots and `report.json` (verdict, commit, each assertion, the video check<, the network probe>).

- Assertions decide, video shows. PASS needs at least one assertion and no FAIL or INCONCLUSIVE. INCONCLUSIVE is not a pass. A missing video, or one that is a single flat color, makes the drive INCONCLUSIVE.
- Before and after use the same journey and the same data. For a bug, a before run that passes means no reproduction, so no fix.
- Exercise the real user path. Capture the trigger and the end state. Check side effects: <files, rows, requests, a reload round trip>.
- Mocks only behind a production boundary: <which ones are allowed here, if any>.
- A new commit needs the after run again.
- List in the report what was not checked: mocks, skipped entry points, environment gaps.

## Cleanup

```bash
node .agents/skills/verify-<app>/control-<app>.mjs cleanup
```

Stops only what this run started (pids in the run folder), never by process name, and removes the scratch home. Evidence stays in `/tmp/<repo>-<run-id>/`. <scaffolding to remove, if any>.

## Helpers

- `control-<app>.mjs`: the control CLI above. `--help` lists commands.
- `journeys/*.mjs`: maintained drives. <list them>.
- <any other script, with its exact invocation>.
````
