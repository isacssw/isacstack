---
name: create-verification-skill
description: "Generate a repo-local verification skill (`.agents/skills/verify-<app>/`) that launches the app, drives it the way a user does with Playwright (web) or Playwright `_electron` / CDP (Electron), records video, and gives PASS, FAIL or INCONCLUSIVE. Use on the first task in a repo that needs proof in the real app and finds no verify skill, or when asked to \"make a verify skill for this repo\"."
disable-model-invocation: true
---

# Create a verification skill

Every serious project needs a scripted way to drive the real app and prove behavior: launch it, exercise a feature the way a user would, and capture evidence. This skill generates that as a repo-local skill at `.agents/skills/verify-<app>/`, tailored to the repo, with a symlink at `.claude/skills/verify-<app>` so Claude Code and Codex both find it. You write the generator's output for the next agent, not for a human: it will be read cold, mid-task, by an agent that has never seen the app.

## 0. When to run it

Build it on the first task that needs proof in the real app and finds no `.agents/skills/verify-*/` in the repo. Do not offer it up front or build it ahead of need. Build it as part of that task, then use it for that task's proof. From then on it grows with each run through [`maintain-verification-skill`](../maintain-verification-skill/SKILL.md).

Unattended work stays off for a repo until its verify skill exists and has been proven once.

## 1. Interview the repo, not the user

Answer these from the codebase and only ask Isac what you cannot observe:

- **Surface:** what does a user actually touch? Web and Electron are first-class here. A CLI/TUI, an API or a library is fine too, with a lighter recipe (see the last bullet of this list). A repo can have several surfaces; pick the primary one and note the rest.
- **Run:** how does the app start locally? Prefer the repo's own documented dev command (package scripts, Makefile, README quickstart). Note ports, env files, env vars, seed data, migrations and auth.
- **Drive:** how can an agent interact with it programmatically? Existing harnesses first: Playwright or Cypress specs, an Electron debug port, expect scripts, curl-able endpoints. Then the generic recipe, with the connection, page selection and interaction loop from [`control-ui`](../control-ui/SKILL.md):
  - **Web:** Playwright drives Chromium against the dev server.
  - **Electron:** Playwright `_electron.launch` when the app can start from its main entry (a fresh app and profile per drive). CDP (`--remote-debugging-port`, then `connectOverCDP`) when the app only starts through its own script. An attached instance keeps its state between drives, so each journey starts by resetting it (reload, or go to the start route).
  - **Electron video:** do not trust Playwright's `recordVideo` for Electron. On serra it stalled the real window (it never loaded, page calls hung), and it writes one video per window, so a splash or hidden helper window that closes leaves a blank video that can pass for the evidence. The starter records Electron from screenshot frames (one every 250 ms, encoded with ffmpeg) by default, and checks every video, web included: a video that is one flat color turns a PASS into INCONCLUSIVE. `electron.video: 'native'` is opt-in. It keeps the native file only when it is not blank, otherwise the frame video. Set `electron.windowUrl` when the app opens another window before the real one.
  - **CLI/TUI:** a tmux or PTY session per drive. **Service:** plain HTTP.
- **Observe:** what evidence can be captured? Video, screenshots, ARIA snapshots, terminal transcripts, response bodies, logs, exit codes, DB state.
- **Isolate:** can two instances run side by side (ports, data dirs, profiles)? Isac can run several T3 threads in separate worktrees at once. If two instances cannot coexist, say so in the generated skill: refusing to double-drive a shared instance beats corrupting Isac's own session.
- **Keep off real data and the network:** what would a drive touch by default? Profiles, prefs or config under `~`, the Keychain, tokens in the shell env, live APIs (Slack, GitHub, a cloud backend), `npx` fetches. If any of these apply, turn on the starter's `isolation`. It is the standard option for desktop apps, and for any app that reads `~` or calls out:
  - `scratchHome`: `HOME`, the XDG dirs and Electron's `--user-data-dir` point into the run folder, made fresh for every drive, with a minimal env in place of yours. `seedHome` fills the home with fake profiles and prefs before each launch, made with the repo's own create functions where it has them. With `HOME` moved, macOS finds no login keychain. Point every app-specific home variable (`<APP>_HOME`, a config path) into the run folder in `APP.env` too.
  - `offline` (macOS): `launch`, `drive`, `screenshot` and `snapshot` re-run inside `sandbox-exec`, loopback and Unix sockets only. Everything the app starts inherits the block, and each drive probes the network from the app's own process (Electron main) and prints `network from the app: refused (EPERM)`. A probe that gets through makes the drive INCONCLUSIVE. Offline Electron runs with `--no-sandbox`, because Chromium's own sandbox cannot start inside `sandbox-exec`. Install everything first: `doctor --pre` and installs run outside the sandbox. Fake what the journey needs from outside (a scripted CLI first on `PATH`, a local stub server) and say so in the skill.
  - Gotcha: an in-process block (`NODE_OPTIONS=--require` a fetch or `net` stub) does not work for Electron. Under Playwright, `NODE_OPTIONS` never reached Electron's main process. Block at the OS level.
  - Linux has no `sandbox-exec`: wrap the CLI in `unshare -rn` and bring `lo` up, or say in the skill that drives are online.

If the checkout doesn't build or start as-is, fix that first (or report it precisely) before generating; a skill written against a broken base teaches wrong steps. When an irrelevant missing asset blocks startup (a static dir the API never serves, a sample config), the generated skill may create it, clearly marked as verification scaffolding, and remove it in cleanup.

## 2. Generate the skill

Layout, all committed with the task that needed it:

```text
.agents/skills/verify-<app>/
  SKILL.md                     Launch, Doctor, Drive, Evidence, Cleanup, Helpers
  control-<app>.mjs            the control CLI (start from scripts/control-starter.mjs)
  journeys/<feature>.mjs       re-runnable drives, one per proven flow
  references/features/
    README.md                  index, conventions, sweep order
    <area>.md                  one file per feature area
.claude/skills/verify-<app> -> ../../.agents/skills/verify-<app>
```

Make the symlink with `mkdir -p .claude/skills && ln -s ../../.agents/skills/verify-<app> .claude/skills/verify-<app>`, and check that `cat .claude/skills/verify-<app>/SKILL.md` works.

**The control CLI.** Copy [`scripts/control-starter.mjs`](scripts/control-starter.mjs) to `.agents/skills/verify-<app>/control-<app>.mjs` and fill in its `APP` block from the interview: services and ports, base URL or Electron entry and window, env files, a per-run data dir, isolation (scratch home, seed, offline), the data check, the seed step, and the build-freshness check. Delete what the app does not use. Add commands only when a feature needs one the starter lacks. It gives you `launch`, `doctor`, `drive <journey> --label before|after`, `screenshot`, `snapshot`, `info` and `cleanup`. Add `playwright` (and `electron` for Electron apps) to the repo's devDependencies if missing. For a CLI/TUI or service, keep the same command names and replace the session code with tmux or HTTP. [`references/generated-skill-template.md`](references/generated-skill-template.md) is the SKILL.md skeleton to fill.

Write `SKILL.md` with YAML frontmatter (`name: verify-<app>` and a `description` that names the app, the surface, and when to reach for it; without frontmatter the skill never registers) and these sections, each grounded in what the interview actually found (no placeholders left):

- **Launch:** the exact command that starts the app for verification, and how to tell it's ready (a URL that answers, a log line, a window). Launch must reach a usable state from an empty data dir, including any migrations and seed data. Ready means usable, not just that a process answers. A database health check can pass while its init scripts are still running. Include teardown. For a short-lived CLI or TUI there is no server to keep alive: launch means build the binary (or install deps) once, then start each drive in its own isolated PTY or tmux session.
- **Doctor:** one read-only check that answers "is this instance worth driving?" It checks four things and stops the run on any failure:
  1. **The running build matches the checkout.** The app's reported revision equals `git rev-parse HEAD`, or the process on the port was started from this checkout, or the built bundle is newer than every source edit. A video of a stale build is not proof.
  2. **Ports are free** before launch, and owned by this run after it.
  3. **Data is ready:** migrations applied, seed data present, the precondition records each journey needs.
  4. **Env files exist and git ignores them** (`git check-ignore -q <file>` passes and `git ls-files <file>` is empty). Agents may read key names, never print values in chat, logs or reports.
  An agent runs doctor first, and again whenever anything looks off.
- **Drive:** the harness recipe with real selectors and commands from this repo, not examples. Prefer stable handles (ARIA roles and names, `data-*` attributes, prompt strings, route paths) over coordinates and tab order. Wait on observable end states, never fixed sleeps. A journey is a module in `journeys/` that the CLI runs; one-off journeys for a single task live in the run folder, and a one-off that proves useful again gets promoted into `journeys/`.
- **Evidence:** what to capture for a proof and where it goes. Run output (videos, screenshots, ARIA snapshots, logs, reports, one-off scripts) goes to `/tmp/<repo>-<run-id>/` and is never committed; it gets attached to the PR. Video is recorded on every drive, and a missing or blank video is not proof. State the proof standards:
  - Exercise the real user path, not internal setters or test-only endpoints.
  - Capture the action and the resulting state, not just the final screen.
  - Verify side effects (files written, rows inserted, messages sent) alongside what's visible.
  - Mocks only where a production boundary already isolates the external system.
  - When the safe path is a dry-run or test mode, verify what it actually skips by observing (files, network, git refs) rather than trusting its name: some dry-runs still touch the network or open a browser.
  - See [`prove-it-works`](../principle-prove-it-works/SKILL.md) for why proxies do not count.
  - **Assertions decide, video shows.** Each drive ends in PASS, FAIL or INCONCLUSIVE from its assertions. INCONCLUSIVE (a precondition missing, the drive stopped early, no assertion ran) is not a pass.
  - **Before and after.** The same journey with the same data runs on the base (`--label before`) and on the change (`--label after`). For a bug, a before run that does not fail means no fix. A new commit needs the after run again.
- **Cleanup:** how to tear down instances the run created. Never kill by process name; kill what you started (the CLI keeps pids in the run folder). Cleanup removes instances and scratch state, never the evidence: proof artifacts survive the teardown in `/tmp/<repo>-<run-id>/`.
- **Helpers:** any script the skill ships is executable and its invocation is shown in the skill body. A helper the reader has to reverse-engineer is not a helper.

**Worktree env setup (optional).** Only when Isac asks for it in a repo: a committed setup script that copies a fixed list of env files from the main checkout into a fresh worktree (copy, not link), sets them owner-only and installs packages, run on worktree creation. Doctor's env-file check already covers the result. Do not build it unasked.

## 3. Seed the feature map

Create `.agents/skills/verify-<app>/references/features/README.md` plus one file per user-facing feature area you can identify (aim for the top 3-5 to start, from routes, commands, menus, or docs). Follow the shape in [`references/feature-map-example/`](references/feature-map-example/), with a README index and one file per area. Each file answers, from the user's point of view: what the feature is, how to reach it, how to drive it with the harness, and what observable end state proves it works. The four H2s are `Sub-features`, `How to get to it (user POV)`, `Driving it with control-<app>`, and `Gotchas`. If the seed data lacks a precondition that a journey needs, the journey reports INCONCLUSIVE (or FAIL if the app is wrong) and the reason goes in that feature's `Gotchas`. Never weaken the journey to make it pass. The map is the repo's maintained verification source; a proof that drives one convenient entry point is incomplete when the map lists others.

Grow the map from the task in hand. The feature the current task touches must have a file and a journey; the rest can start as short entries and fill in on later runs.

## 4. Prove the generated skill before handing it over

Run its own instructions end to end once: `doctor --pre`, launch, doctor, drive ONE mapped feature with video (one is enough; the map exists so later runs can cover the rest), capture evidence, clean up. Watch the video, or look at frames from it: the drive's `video:` line must say `ok`, and the frames must show the app, not a flat color or a window that closed. With isolation on, the drive must print `network from the app: refused`, and its files must land in the scratch home, not in `~`. Check three things after cleanup: the evidence and its video still exist in `/tmp/<repo>-<run-id>/` (a cleanup that eats the proof fails this step), nothing the run started is still holding a port, and the drive's verdict is what the app's real state says it should be. Prove the verdict logic once too: a journey with an assertion that cannot hold must print FAIL, not PASS. Fix what fails, and run the generated cleanup after every failed iteration too, so broken attempts don't strand processes and ports. A generated skill that was never executed is a draft, not a deliverable. If you proved it in a stand-in for the real target (a local stack in place of a remote one, a dev build in place of a packaged app), list every setup step the stand-in did that the target will not. Those steps stay unverified until a run on the real target covers them.

## 5. Hand off

The verify skill, CLI, journeys and feature map are part of the repo and ship in the same PR as the task that needed them (or their own PR if that task has none). Run output never does. Say in the PR what the skill covers so far and what it does not.

From then on, [`maintain-verification-skill`](../maintain-verification-skill/SKILL.md) adds what each run teaches. A full audit pass runs only when Isac asks; suggest a cadence only if he asks.
