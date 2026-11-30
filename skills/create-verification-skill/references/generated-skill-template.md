# Generated skill template

The skeleton for `.agents/skills/verify-<app>/SKILL.md`. Replace every `<...>` with what the repo interview found, and delete any line that does not apply. A finished skill has no angle brackets left. A single-area repo drops the Areas section, `--areas` and the area paths, and keeps journeys in `journeys/`. Local mode keeps the local-mode paragraph; committed mode deletes it.

````markdown
---
name: verify-<app>
description: "Launch and drive <app> (<web app on Playwright | Electron app on Playwright _electron | Electron app over CDP>, plus HTTP journeys for its API) to prove a change in the real app: doctor, before and after drives with video or a request log, PASS / FAIL / INCONCLUSIVE. <Areas: billing, orgs.> Use when a task needs proof that <app> behaves as a user expects."
---

# Verify <app>

Drive <app> the way a user does and prove behavior with assertions and video. Every command runs from the repo root:

```bash
node .agents/skills/verify-<app>/control-<app>.mjs --help
```

Run output goes to `/tmp/<repo>-<run-id>/`. It is never committed. `RUN_ID` picks the run; without it, commands use this checkout's latest run.

<Local mode only: this skill is kept outside the repo and linked in. If `.agents/skills/verify-<app>` is missing in a checkout, run `~/.agents/skills/create-verification-skill/scripts/link-verify.sh`. Edits to it are committed in `$(link-verify.sh --where)`, never in the repo, and PRs never mention its paths.>

## Launch

```bash
node .agents/skills/verify-<app>/control-<app>.mjs doctor --pre   # ports free, env files in place
node .agents/skills/verify-<app>/control-<app>.mjs launch --areas <area,...>   # prints: export RUN_ID=<id>
export RUN_ID=<id>
```

- Starts: <services and ports, for example `npm run dev` on 5173>.
- Ready when: <URL answers / window shows / log line>, with <seed data> loaded into a fresh data dir at `/tmp/<repo>-<run-id>/data`.
- Needs: <env files, accounts, local services>.
- Two instances side by side: <yes, ports derive from ... | no: never drive an instance this run did not start>.
- World per drive: <a scratch HOME at `/tmp/<repo>-<run-id>/home` seeded with <fake profiles, prefs>, its own `--user-data-dir`, a minimal env. The app never sees your real <profiles, prefs, Keychain> | none: drives use your real HOME, so <what they may touch>>.
- Network: <offline: every drive runs inside `sandbox-exec` (loopback and Unix sockets only) and prints `network from the app: refused (EPERM)`; a probe that gets through is INCONCLUSIVE. Fakes: <scripted CLI on PATH, local stub> | online: <what the app reaches>>.
- Roles: <role → account source>. Login: <real flow | dev shortcut for setup, so "not checked: login">.
- Shared data: <no, per-run database | yes: touch only records tagged `vr-<run-id>`, never delete or bulk-edit others>.
- Seed more areas into a running instance: `control-<app>.mjs seed --areas <area>`.

## Doctor

```bash
node .agents/skills/verify-<app>/control-<app>.mjs doctor
```

Run first, and again whenever anything looks off. Every line must say `ok`:

- **Build matches checkout:** <how: reported revision vs `git rev-parse HEAD` | listener cwd is this checkout | bundle newer than source>.
- **Ports:** <ports> owned by this run.
- **Data ready:** <what the data check looks for>.
- **Env files:** <files> exist and git ignores them. Read key names only, never print values.
- **Areas:** each seeded area's `ready` line. `WARN` makes only that area's journeys INCONCLUSIVE.

## Areas

```bash
node .agents/skills/verify-<app>/control-<app>.mjs areas                       # what each area owns
node .agents/skills/verify-<app>/control-<app>.mjs areas --changed origin/<main>  # which areas this diff touches
```

Areas: <area>: <one line on what it covers>. Each `areas/<area>/area.mjs` `owns` block is the one source for paths, routes and API prefixes; read it through `areas`, never copy it here.

Drive every matched area. In each, read `areas/<area>/features/README.md` and the feature files the change touches. A path no area owns gets a one-off journey in the run folder and a "no area map" line in the report.

## Drive

```bash
node .agents/skills/verify-<app>/control-<app>.mjs drive .agents/skills/verify-<app>/areas/<area>/journeys/<flow>.mjs --label before
node .agents/skills/verify-<app>/control-<app>.mjs drive .agents/skills/verify-<app>/areas/<area>/journeys/<flow>.mjs --label after
node .agents/skills/verify-<app>/control-<app>.mjs snapshot [<route>]     # ARIA tree, to find handles
node .agents/skills/verify-<app>/control-<app>.mjs screenshot [<route>]
```

A journey is an ES module. UI, logged in as a role:

```js
export const role = '<role>';
export default async ({ page, assert, shot, snapshot, log }) => {
  await page.getByRole('<role>', { name: '<name>' }).click();
  await assert.visible(page.getByRole('<role>', { name: '<name>' }), '<what the user sees>');
  await shot('<state>');
};
```

HTTP, for a backend change:

```js
export const kind = 'http';
export default async ({ as, assert, eventually, tag }) => {
  const { api } = await as('<role>');
  const res = await api.post('<path>', { data: { /* ... */ } });
  assert.equal(res.status(), <status>, '<what the call does>');
  assert.equal((await (await api.get('<read-back path>')).json()).<field>, <value>, '<side effect>');
};
```

- HTTP journeys go through <the front door the UI uses>, never an internal service port or an imported service function. Read every side effect back. Poll async work with `eventually`. If a UI calls the endpoint, drive that UI journey too.

- `assert.ok`, `assert.equal`, `assert.visible`, `assert.hidden` give PASS or FAIL. `assert.inconclusive` records a check that could not be made.
- Handles: <the repo's stable handles: ARIA names, `data-testid`, routes, chords>.
- Waits: on observable end states, never fixed sleeps. <streaming, debounce or animation notes>.
- One-off journeys for a single task go in the run folder. Promote one into `journeys/` when it proves useful again.
- Feature recipes: [`references/features/`](references/features/). Read the file for the area under test and drive every entry point it lists that the change can affect.

## Evidence

Each drive writes `/tmp/<repo>-<run-id>/<area>--<journey>-<label>/` with `report.json` (verdict, area, commit, each assertion, the video check<, the network probe>), plus, for a UI drive, <`video.webm` (web, native) | `video.mp4` (Electron: a screenshot every 250 ms, since Playwright's recordVideo blanks or stalls Electron windows)>, numbered screenshots and ARIA snapshots, or, for an HTTP drive, `http.ndjson` (requests and responses, no headers).

- Assertions decide, video shows. PASS needs at least one assertion and no FAIL or INCONCLUSIVE. INCONCLUSIVE is not a pass. A UI drive with a missing video, or one that is a single flat color, is INCONCLUSIVE.
- Before and after use the same journey and the same data. For a bug, a before run that passes means no reproduction, so no fix.
- Exercise the real user path. Capture the trigger and the end state. Check side effects: <files, rows, requests, a reload round trip>.
- Mocks only behind a production boundary: <which ones are allowed here, if any>.
- A new commit needs the after run again.
- List in the report what was not checked: mocks, skipped entry points, environment gaps.

## Cleanup

```bash
node .agents/skills/verify-<app>/control-<app>.mjs cleanup
```

Stops only what this run started (pids in the run folder), never by process name, and removes the scratch home, the cached logins and the app's run data (`<scratch entries>`: it holds sessions and password hashes). Evidence stays in `/tmp/<repo>-<run-id>/`. <scaffolding to remove, if any>.

## Helpers

- `control-<app>.mjs`: the control CLI above. `--help` lists commands.
- `areas/<area>/journeys/*.mjs` (and `journeys/*.mjs` for app-wide drives): maintained drives. <list them>.
- <any other script, with its exact invocation>.
````
