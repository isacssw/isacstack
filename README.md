# isacstack

A public collection of AI agent skills by [@isacssw](https://github.com/isacssw). Each skill is a plain `SKILL.md` file in the [Agent Skills](https://agentskills.io) format, so it works in Claude Code, Codex and other agents that read skills.

## Skills

| Skill | Say | What it does |
|---|---|---|
| _No skills yet_ | | The first ones are on the way. See [CONTRIBUTING.md](CONTRIBUTING.md) to add one. |

## Install

Install everything:

```bash
git clone https://github.com/isacssw/isacstack
cp -R isacstack/skills/* ~/.claude/skills/   # Claude Code
cp -R isacstack/skills/* ~/.codex/skills/    # Codex
```

Or install one skill by copying its folder, e.g. `cp -R isacstack/skills/<skill-name> ~/.claude/skills/`.

**Other agents:** use the [`skills` CLI](https://skills.sh) (`npx skills add isacssw/isacstack`), or copy the skill folder into wherever your agent loads skills from. If your agent has no skill support, paste the body of `SKILL.md` into its instructions.

## Structure

```
isacstack/
├── skills/                  # one folder per skill: skills/<name>/SKILL.md
├── templates/
│   └── SKILL.template.md    # starting point for a new skill
├── docs/
│   └── research-conventions.md
├── CONTRIBUTING.md
└── LICENSE
```

## Make them yours

These are starting points. Edit them. Keep personal settings (models, paths, accounts) in your own `CLAUDE.md` or `AGENTS.md` instead of in the skill, so you can update skills without losing them.

## Credits

Inspired by these collections:

- [pstack](https://github.com/backnotprop/pstack) by Lauren Tan (mirror of [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack))
- [gstack](https://github.com/garrytan/gstack) by Garry Tan
- [tstack](https://github.com/t3dotgg/tstack) by Theo Browne

## License

[MIT](LICENSE)
