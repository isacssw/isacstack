# isacstack

Isac's personal collection of agent skills, shared for anyone to use.

## How it's organised

Each skill lives in its own folder: `skills/<name>/SKILL.md`. A skill can also have a `references/` folder for longer docs and a `scripts/` folder for helper scripts.

## Install

Copy a skill folder into your agent's skills directory:

```bash
git clone https://github.com/isacssw/isacstack
cp -R isacstack/skills/<name> ~/.claude/skills/   # Claude Code
cp -R isacstack/skills/<name> ~/.codex/skills/    # Codex
```

## Skills

| Skill | Say | What it does |
|---|---|---|
| [show-visually](skills/show-visually/SKILL.md) | "show visually" | Turns the architecture, bug, plan or flow under discussion into a hand-drawn explanatory diagram. Uses native image generation when the agent has it, otherwise renders a hand-drawn HTML sketch with headless Chromium. |
| [explainer-video](skills/explainer-video/SKILL.md) | "make an explainer video" | Turns a spike, PR, architecture or decision into a 1–3 minute narrated, hand-drawn MP4 with synced captions. Needs `uv`, `ffmpeg` and Node. |

## License

MIT, see [LICENSE](LICENSE).
