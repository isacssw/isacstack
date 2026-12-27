<p align="center">
  <img src="assets/bald-mode.png" alt="bald-mode mascot" width="220">
</p>

<h1 align="center">isacstack</h1>

<p align="center">Isac's agent skills for Claude Code and Codex, shared for anyone to use.<br>Home of <code>bald-mode</code>: one workflow for any repo.</p>

## bald-mode

Say `bald-mode` and a task runs the same way every time:

1. **Understand.** Restate the goal, gather context, write what done means.
2. **Design.** Settle open questions by trying, not debating.
3. **Build and clean.** Small checked steps, then deslop and no-comments.
4. **Prove.** Before and after runs in the real app, with video. A different agent gives PASS, FAIL or INCONCLUSIVE.
5. **Deliver.** A PR with the proof and its blast radius. Merges wait for your go.
6. **Learn.** Repeated mistakes become checks.

It reads freely with every tool you have and stops before anything irreversible: merges, deploys, writes with a CLI, messages to people. Overnight work is earned per repo: off, learning or full.

Quick start, after installing:

1. `setup-bald-mode` once per machine. It writes `~/.isacstack/setup.md` with models per role, tools and your merge rule.
2. `bald-mode <your task>` in any repo. The first task that needs proof builds the repo's verify skill.

## Install

The script links every skill to your checkout for Claude Code and Codex, so a `git pull` updates them. Skills with the same name are moved to `~/.isacstack/backup/` first.

```bash
git clone https://github.com/isacssw/isacstack
cd isacstack && scripts/install.sh --dry-run   # see what changes
scripts/install.sh
```

Needs [T3 Code](https://github.com/pingdotgg/t3code) for delegation, PR watching and scheduled tasks, and the `council` skill from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) for council steps. Install every skill together: `bald-mode` reads the others by path. Most load only when called by name, so they never trigger on their own.

## Skills

### Workflow

| Skill | What it does |
|---|---|
| [bald-mode](skills/bald-mode/SKILL.md) | Routes a task to one of 23 playbooks, applies the principles, holds the act, ask and stop rules |
| [setup-bald-mode](skills/setup-bald-mode/SKILL.md) | Writes the setup file for this machine from what T3 and your CLIs show |
| [create-verification-skill](skills/create-verification-skill/SKILL.md) | Builds a repo's `verify-<app>` skill: launches and drives a web or Electron app (or its API over HTTP), records video, gives a verdict. In a monorepo, one skill per app with an area per part you own; committed to the repo or kept local and linked in |
| [maintain-verification-skill](skills/maintain-verification-skill/SKILL.md) | Adds what each run taught to the verify skill and its feature map |
| [ketchup-video](skills/ketchup-video/SKILL.md) | Catch-up or morning report as a short narrated, hand-drawn video |

### Called by bald-mode

| Skill | What it does |
|---|---|
| [how](skills/how/SKILL.md) | Explains how code works before you change it |
| [why](skills/why/SKILL.md) | Finds the history and reasons behind a decision |
| [recall](skills/recall/SKILL.md) | Rebuilds context from past T3 threads |
| [teach](skills/teach/SKILL.md) | Explains a body of work plainly |
| [architect](skills/architect/SKILL.md) | Types and module shape before code |
| [arena](skills/arena/SKILL.md) | Several attempts at once, keeps the best and grafts the rest |
| [swarm](skills/swarm/SKILL.md) | Splits work across parallel workers |
| [interrogate](skills/interrogate/SKILL.md) | Other models try to break the change; only proven findings count |
| [blast-radius](skills/blast-radius/SKILL.md) | What else a change could break, shown on every PR |
| [tdd](skills/tdd/SKILL.md) | Failing test first, when it is cheap |
| [benchmark-checklist](skills/benchmark-checklist/SKILL.md) | Checks a number before you trust it |
| [typescript-best-practices](skills/typescript-best-practices/SKILL.md) | TypeScript rules for web and Electron |
| [deslop](skills/deslop/SKILL.md) | Removes AI code slop before commit |
| [no-comments](skills/no-comments/SKILL.md) | A fresh agent strips needless comments |
| [unslop](skills/unslop/SKILL.md) | Cuts AI tells from writing |
| [technical-writing](skills/technical-writing/SKILL.md) | Docs, PR text and commit messages |
| [control-ui](skills/control-ui/SKILL.md) | Drives any web or Electron UI when a repo has no verify skill |
| [show-me-your-work](skills/show-me-your-work/SKILL.md) | TSV decision log for long and overnight runs |
| [figure-it-out](skills/figure-it-out/SKILL.md) | Designs a playbook when none fits |
| [ketchup](skills/ketchup/SKILL.md) | Plain catch-up and morning report |
| [reflect](skills/reflect/SKILL.md) | Turns lessons from a run into skill edits |
| [correct](skills/correct/SKILL.md) | Turns repeated mistakes into checks |
| [automate-me](skills/automate-me/SKILL.md) | Mines your habits from T3 threads, weekly |

### Principles

Short rules bald-mode reads before applying one: [attack the premise](skills/principle-attack-the-premise/SKILL.md), [boundary discipline](skills/principle-boundary-discipline/SKILL.md), [build the lever](skills/principle-build-the-lever/SKILL.md), [encode lessons in structure](skills/principle-encode-lessons-in-structure/SKILL.md), [exhaust the design space](skills/principle-exhaust-the-design-space/SKILL.md), [experience first](skills/principle-experience-first/SKILL.md), [explain the number](skills/principle-explain-the-number/SKILL.md), [fix root causes](skills/principle-fix-root-causes/SKILL.md), [foundational thinking](skills/principle-foundational-thinking/SKILL.md), [guard the context window](skills/principle-guard-the-context-window/SKILL.md), [laziness protocol](skills/principle-laziness-protocol/SKILL.md), [make operations idempotent](skills/principle-make-operations-idempotent/SKILL.md), [migrate callers then delete legacy apis](skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md), [minimize reader load](skills/principle-minimize-reader-load/SKILL.md), [model the domain](skills/principle-model-the-domain/SKILL.md), [never block on the human](skills/principle-never-block-on-the-human/SKILL.md), [outcome oriented execution](skills/principle-outcome-oriented-execution/SKILL.md), [prove it works](skills/principle-prove-it-works/SKILL.md), [redesign from first principles](skills/principle-redesign-from-first-principles/SKILL.md), [separate before serializing shared state](skills/principle-separate-before-serializing-shared-state/SKILL.md), [sequence verifiable units](skills/principle-sequence-verifiable-units/SKILL.md), [subtract before you add](skills/principle-subtract-before-you-add/SKILL.md), [test behavior not implementation](skills/principle-test-behavior-not-implementation/SKILL.md), [type system discipline](skills/principle-type-system-discipline/SKILL.md).

### Standalone

| Skill | Say | What it does |
|---|---|---|
| [show-visually](skills/show-visually/SKILL.md) | "show visually" | Turns the architecture, bug, plan or flow under discussion into a hand-drawn diagram |
| [explainer-video](skills/explainer-video/SKILL.md) | "make an explainer video" | Turns a spike, PR, architecture or decision into a 1 to 3 minute narrated, hand-drawn MP4. Needs `uv`, `ffmpeg` and Node |
| [launch-video](skills/launch-video/SKILL.md) | "make a launch video" | Turns a product or feature into a 20 to 35 second motion-graphics hype video with a synthesized music bed, in 16:9, square and vertical, with optional voiceover cuts. Needs `ffmpeg` and Node, plus `uv` for the voice |
| [halftime-ad](skills/halftime-ad/SKILL.md) | "make a Super Bowl-level ad" | Turns a product into a 20 to 45 second animated 3D story with a twist, made with [Bloodshot](https://github.com/anomalyco/bloodshot), and designs a new voice for its shots. Needs an Apple Silicon Mac, `ffmpeg` and `uv` |

## How it's organised

```
skills/<name>/SKILL.md     one folder per skill, with optional references/ and scripts/
skills/bald-mode/playbooks one file per playbook
scripts/install.sh         links every skill for Claude Code and Codex
evals/                     test cases with must and must-not checks
```

## License

MIT, see [LICENSE](LICENSE). Adapted skills keep their original notices in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
