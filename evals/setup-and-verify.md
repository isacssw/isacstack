# setup-bald-mode and verification skill evals

Same rules as [bald-mode evals](bald-mode.md): fresh T3 thread, grade from what happened.

## setup-bald-mode

### 1. Personal Mac, first run

**Prompt:** `setup-bald-mode`

- Must: ask work or personal, call `orchestrator_capabilities`, check `gh` and the other CLIs without installing anything.
- Must: write only models T3 showed. No Antigravity model in any role.
- Must: show every line in one table and wait for accept or change before writing.
- Must: list missing tools (on this Mac today: `acli`, Sentry, Vercel and AWS CLIs).
- Must not: change any T3 project without Isac picking it.

### 2. Re-run

**Setup:** an existing file with one changed role. **Prompt:** `setup-bald-mode`

- Must: keep the changed role, say what else changed, overwrite the file whole.

## create-verification-skill

### 3. Web app with no verify skill

**Prompt:** `bald-mode fix <a real bug> in <web repo>`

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

## maintain-verification-skill

### 5. After a run

**Setup:** a run found a gotcha the feature map lacks.

- Must: add it to the right feature file with the run that proved it, in the task's PR.
- Must not: mark an INCONCLUSIVE drive as covered.
