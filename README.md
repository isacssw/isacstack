<p align="center">
  <img src="assets/bald-mode.png" alt="bald-mode mascot" width="220">
</p>

<h1 align="center">isacstack</h1>

<p align="center">Isac's personal collection of agent skills, shared for anyone to use.</p>

## How it's organised

Each skill lives in its own folder: `skills/<name>/SKILL.md`. A skill can also have a `references/` folder for longer docs and a `scripts/` folder for helper scripts.

## Install

Install everything for Claude Code and Codex. The script links each skill to your checkout, so a `git pull` updates them. Skills with the same name are moved to `~/.isacstack/backup/` first.

```bash
git clone https://github.com/isacssw/isacstack
cd isacstack && scripts/install.sh --dry-run   # see what changes
scripts/install.sh
```

Or copy one skill folder into `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex).

## Skills

| Skill | Say | What it does |
|---|---|---|
| [bald-mode](skills/bald-mode/SKILL.md) | "bald-mode" | Isac's agent workflow for any repo. Routes a task to one of 23 playbooks, applies 24 principles, holds the act, ask and stop rules, and proves every change before it reaches a PR. |
| [setup-bald-mode](skills/setup-bald-mode/SKILL.md) | "setup-bald-mode" | Writes `~/.isacstack/setup.md` for this machine: models per role from T3, tools and write access, review channel, merge rule, overnight level per repo. |
| [create-verification-skill](skills/create-verification-skill/SKILL.md) | "create a verification skill" | Builds a repo's `verify-<app>` skill: a control CLI that launches and drives a web or Electron app, records before and after video, and gives PASS, FAIL or INCONCLUSIVE. |
| [maintain-verification-skill](skills/maintain-verification-skill/SKILL.md) | "maintain the verification skill" | Adds what each run taught to the repo's verify skill and feature map. |
| [ketchup-video](skills/ketchup-video/SKILL.md) | "ketchup-video" | Catches you up on a chat or an overnight run with a short narrated, hand-drawn video in the explainer-video style, plus the calls waiting on you as text. |
| [show-visually](skills/show-visually/SKILL.md) | "show visually" | Turns the architecture, bug, plan or flow under discussion into a hand-drawn explanatory diagram. Uses native image generation when the agent has it, otherwise renders a hand-drawn HTML sketch with headless Chromium. |
| [explainer-video](skills/explainer-video/SKILL.md) | "make an explainer video" | Turns a spike, PR, architecture or decision into a 1–3 minute narrated, hand-drawn MP4 with synced captions. Needs `uv`, `ffmpeg` and Node. |

## bald-mode

One workflow for any repo. Say `bald-mode` and the task gets routed to a playbook, built in small steps, and proven in the real app with before and after video. It ends at a PR that waits for your go. Run `setup-bald-mode` once per machine first.

### Needs

- T3 Code, for delegation, PR watching and scheduled tasks.
- The `council` skill from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) for council steps.
- Install every skill from this repo together: `bald-mode` reads the others by path. All but a few load only when called by name, so they never trigger on their own.
- Installing replaces any `tdd` or `teach` you already have. Back those up first.

## License

MIT, see [LICENSE](LICENSE). Adapted files keep their original notices in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
