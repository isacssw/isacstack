---
name: setup-bald-mode
description: Configure bald-mode for this machine. Detects the models T3 can delegate to and the CLIs that are signed in, then writes ~/.isacstack/setup.md with models per role, tools, write access, review channel, merge rule, design source and overnight level per repo. Use for /setup-bald-mode, "set up bald-mode", or changing bald-mode's models or tools.
disable-model-invocation: true
---

# Setup bald-mode

Write `~/.isacstack/setup.md`, the one file `bald-mode` reads when it starts. One file per machine: the work MacBook and the personal Mac each have their own.

## Steps

### 1. Which setup

Ask whether this machine is `work` or `personal`. If the file exists, read its `# setup:` line and confirm it instead.

### 2. Detect models

Call T3 `orchestrator_capabilities`. Keep only providers with `canRunChildTask: true`. Record each provider instance id, model id and its effort option name and values (Claude uses `effort`, Codex `reasoningEffort`, Antigravity `thought_level`). Never write a model you did not see here. If T3 tools are missing, stop and say bald-mode needs T3.

In the `personal` setup, never put an Antigravity model in any role. Isac uses Gemini there only directly. In `work`, Gemini 4 Neon comes through the Cursor provider when it is signed in.

### 3. Detect tools

For each tool, check that it is installed and signed in, without changing anything. Report what is missing. Do not install anything on your own.

| Tool | Check |
|---|---|
| GitHub | `gh auth status` |
| Jira | `acli --help`, then its auth status command |
| Sentry | `sentry-cli info` or `sentry --help` |
| Vercel | `vercel whoami` |
| AWS | `aws sts get-caller-identity` |
| Slack, Figma, GrowthBook | Whether the harness has their MCP tools or CLI |
| Package managers | For each repo with an `overnight` line, the `packageManager` in its `package.json`, run as agents run it: `zsh -c 'pnpm --version'`. If that fails and `corepack pnpm --version` works, report it and suggest Isac runs `corepack enable` |

Record which tools can write. Tools keep their normal access. Agents use them to read and investigate, and any write waits for Isac's go.

### 4. Load current state

If `~/.isacstack/setup.md` exists, keep Isac's choices. Drop lines for roles that no longer exist, and replace a model T3 no longer shows. Say what changed.

### 5. Effort

Ask for Isac's usual effort per provider. Default for Claude Opus: `medium`. Every role starts at that effort. The router raises one step for the hardest work and lowers one for routine work, so no role line needs its own level unless Isac wants one. Use each provider's own option name.

### 6. Fill the defaults

| Role | Personal default | Work default |
|---|---|---|
| `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb` | Claude Opus | Codex top model. Claude Opus when Isac prefers it |
| `judgment and prose` | Claude Opus | Claude Opus |
| `workers`, `swarm workers` | Claude Opus | Codex top model |
| `verifier` | Claude Opus, a fresh agent that did not write the code | Codex |
| `arena runners`, `interrogate reviewers`, `council seats` | Claude Opus, Codex top model | Claude Opus, Codex top model, Gemini 4 Neon via Cursor |
| `arena cross-judge pool` | Codex top model | Codex top model, Gemini 4 Neon via Cursor |

The lead is the T3 project's default model and gets no line.

Then fill the rest:

| Line | Ask or detect |
|---|---|
| `tools` | From step 3, with `(can write)` on each tool that can |
| `review request` | Work: the Slack channel for review requests. Personal: none unless Isac names one |
| `merge` | Work: `go, then human review`. Personal: `go, then gh pr merge --admin` |
| `design source` | Work: `figma` (MCP for Claude, plugin for Codex). Personal: `description, examples, council` |
| `taste guide` | A path, or `none` |
| `overnight` | One line per repo: `off`, `learning` or `full`. Default `off` |
| `verify` | One line per repo: where its verify skill lives. `committed` (in the repo, ships in PRs) for repos Isac owns; `local` (a private store linked into each worktree, never pushed) for shared repos. Ask per repo; create-verification-skill also asks when a line is missing |
| `weekly summary` | A T3 thread, or `none` |

### 7. Show and confirm

Show every line in one table, marking any model not detected in step 2. Ask Isac to accept or change lines. Prefer the question tool over free text. Validate again: every model must be one step 2 saw.

### 8. Write the file

Overwrite `~/.isacstack/setup.md` whole, so re-runs stay idempotent. Shape:

```
# bald-mode setup. One line per role. Delete a line to fall back to `workers`.
# setup: personal
# effort: claudeAgent medium, codex medium
# version: 1
feature, refactoring: claudeAgent/claude-opus-5-5 effort=medium
bug-fix: claudeAgent/claude-opus-5-5 effort=medium
perf-issue: claudeAgent/claude-opus-5-5 effort=medium
hillclimb: claudeAgent/claude-opus-5-5 effort=medium
judgment and prose: claudeAgent/claude-opus-5-5 effort=medium
workers: claudeAgent/claude-opus-5-5 effort=medium
swarm workers: claudeAgent/claude-opus-5-5 effort=medium
verifier: claudeAgent/claude-opus-5-5 effort=medium
arena runners: claudeAgent/claude-opus-5-5 effort=medium, codex/gpt-6.2-sol reasoningEffort=medium
arena cross-judge pool: codex/gpt-6.2-sol reasoningEffort=medium
interrogate reviewers: claudeAgent/claude-opus-5-5 effort=medium, codex/gpt-6.2-sol reasoningEffort=medium
council seats: claudeAgent/claude-opus-5-5 effort=medium, codex/gpt-6.2-sol reasoningEffort=medium
tools: gh (can write)
review request: none
merge: go, then gh pr merge --admin
design source: description, examples, council
taste guide: none
weekly summary: none
overnight isacssw/serra: off
verify isacssw/serra: committed
```

### 9. T3 projects

Offer once to set each T3 project to worktree mode (`t3_project_update` with `defaultThreadEnvMode: "worktree"`). Change only the projects Isac picks.

### 10. Weekly summary

If `weekly summary` names a thread, offer to schedule the weekly learning pass as a T3 scheduled task: mine T3 threads with `automate-me`, count escaped bugs, false fails, interventions, time and cost, and list skill-change PRs waiting for Isac's go. Overnight schedules come later, per repo, when a repo reaches `learning` or `full`.

### 11. Confirm

Tell Isac the file was written, what is missing (tools not installed or signed in), and that new runs read it. Re-running this skill updates it.

A repo gets its verify skill on its first task, so this skill does not offer one.
