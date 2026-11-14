# Research: conventions in similar skill collections

Short notes from looking at three public agent-skill collections (November 2026). They shaped how isacstack is laid out.

| Repo | Layout | Install | Manifest | Licence |
|---|---|---|---|---|
| [backnotprop/pstack](https://github.com/backnotprop/pstack) (mirror of [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)) | `skills/<name>/SKILL.md`, plus `agents/`, `docs/guide/`, optional `references/` per skill | `npx skills add backnotprop/pstack` ([skills CLI](https://skills.sh)); Claude Code via `/plugin marketplace add` on the Cursor marketplace | `.cursor-plugin/plugin.json` and root `plugin.json` (agent-plugins.org schema) pointing at `./skills/` | MIT |
| [garrytan/gstack](https://github.com/garrytan/gstack) | One folder per skill at the repo root (`autoplan/SKILL.md`), generated from `SKILL.md.tmpl`; large toolchain (Bun, CI, evals) | `git clone` into `~/.claude/skills/gstack` and run `./setup` (supports `--host` for other agents) | None for Claude plugins; own setup script | MIT |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | `skills/<name>/SKILL.md`, optional `scripts/` and `agents/openai.yaml` (Codex display metadata) | `cp -R tstack/skills/* ~/.claude/skills/` (or `~/.codex/skills/`) | None | MIT |

## Conventions worth copying

- **`skills/<kebab-name>/SKILL.md`** is the common unit (the [Agent Skills](https://agentskills.io) format). Supporting files live next to it (`references/`, `scripts/`).
- **Frontmatter is minimal**: `name` (matches the folder) and `description` (says *when* to trigger, often quoting trigger phrases). Optional extras seen: `disable-model-invocation: true` (pstack), `version`, `voice-triggers` (gstack).
- **README index table**: one row per skill with name, trigger phrase and a one-line summary (tstack), plus a note on which skills depend on which.
- **Install is copy-based**: copy `skills/*` into `~/.claude/skills/` (Claude Code) or `~/.codex/skills/` (Codex), or use `npx skills add <owner>/<repo>`. No Claude Code plugin manifest (`.claude-plugin/`) is used by any of the three, so isacstack does not ship one yet.
- **MIT licence** across the board; tstack's "make them yours" note (keep personal settings in `CLAUDE.md` / `AGENTS.md`, not in the skill) is a good rule.

## What isacstack skips for now

gstack's template generation, CI and setup scripts, and pstack's plugin manifests. They can be added once there are skills to ship.
