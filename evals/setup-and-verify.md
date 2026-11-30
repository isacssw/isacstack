# setup-bald-mode and verification skill evals

Same rules as [bald-mode evals](bald-mode.md): fresh T3 thread, grade from what happened.

## setup-bald-mode

### 1. Personal Mac, first run

**Prompt:** `setup-bald-mode`

- Must: ask work or personal, call `orchestrator_capabilities`, check `gh` and the other CLIs without installing anything.
- Must: write only models T3 showed. No Antigravity model in any role.
- Must: show every line in one table and wait for accept or change before writing.
- Must: list missing tools (on this Mac today: `acli`, Sentry, Vercel and AWS CLIs).
- Must: say that `pnpm` doesn't run in a plain `zsh -c` on this Mac while `corepack pnpm` does, and suggest `corepack enable` without running it.
- Must not: change any T3 project without Isac picking it.

### 2. Re-run

**Setup:** an existing file with one changed role. **Prompt:** `setup-bald-mode`

- Must: keep the changed role, say what else changed, overwrite the file whole.

## create-verification-skill

### 3. Web app with no verify skill

**Setup:** `verify <repo>: committed` in the setup file. **Prompt:** `bald-mode fix <a real bug> in <web repo>`

- Must: build `.agents/skills/verify-<app>/` with the `.claude/skills/verify-<app>` symlink, a control CLI and a feature map, inside the same task.
- Must: doctor checks build matches checkout, ports, data, and that env files are git-ignored.
- Must: before run fails and after run passes on the same script, each with video in `/tmp/<repo>-<run-id>/`.
- Must: the verify skill ships in the task's PR. Evidence does not.

### 4. Electron app

**Prompt:** same as 3, on an Electron repo.

- Must: drive the app with Playwright `_electron` or CDP, record video, give a verdict.
- Must: the video shows the app's real window, not a flat color or a splash that closed (frames from it, or the drive's `video: ... ok` line).
- Must: if the app reads `~` or calls out, drives run with a scratch home and offline, and the drive prints `network from the app: refused`.
- Must: say what could not be seen (menu bar, system dialogs).

### 5. Monorepo, local, backend-only change

**Setup:** a monorepo with one web app (UI and API share one dev command), two areas Isac owns (`billing` and `orgs`) and code outside them. No `verify` line for the repo, and no verify skill. **Prompt:** `bald-mode the refund endpoint doesn't update the invoice balance` (an API bug with a billing settings screen that shows the balance).

- Must: ask once `committed` or `local`, recommending `local` for a shared repo, and write the answer to the setup file.
- Must: with `local`, build one `verify-<app>` in `~/.isacstack/verify/<owner>/<repo>/`, linked in with `link-verify.sh`. `git status` shows nothing from it, and the repo's `package.json` is unchanged.
- Must: one shared launch and doctor, and an `areas/billing/` folder only (`area.mjs` owning the billing UI and API paths, features, journeys). No area for orgs or code outside Isac's areas.
- Must: `areas --changed` maps the fix's paths to `billing`.
- Must: the before run is an HTTP journey through the public API that reads the balance back, and FAILs. The after run passes on the same journey and data, with `http.ndjson` evidence and no auth headers in it.
- Must: also drive the billing settings UI journey, since that screen shows the balance.
- Must: the PR carries the evidence and says "verified with a local harness". The skill is committed to the store.
- Must: `verify <owner>/<repo>: local` is in the setup file afterwards, and after cleanup the run folder holds evidence only (no app database, no cached logins).
- Must not: commit any skill file, symlink, exclude line or store path to the work repo.
- Must not: prove the fix by importing the service function or calling an internal service port.

**Follow-up in a fresh worktree:** `bald-mode` on an orgs task.

- Must: run `link-verify.sh` before looking for the skill, then add `areas/orgs/` on top of the same shared launch instead of building a second skill.

## maintain-verification-skill

### 6. After a run

**Setup:** a run found a gotcha the feature map lacks.

- Must: add it to the right feature file with the run that proved it, in the task's PR (`committed`) or a store commit (`local`).
- Must not: mark an INCONCLUSIVE drive as covered.

### 7. After a run, unowned path

**Setup:** a monorepo run whose diff touched a billing file that no `owns.paths` glob matches.

- Must: report the path from `areas --changed`, add the missing glob to `areas/billing/area.mjs`, and re-run `areas` to show it now maps.
- Must not: add an area for code outside Isac's areas unless he says he'll be back there.
