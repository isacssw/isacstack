### Authoring or modifying a skill

**You own the skill's voice.**

Isac's skills live in the `isacstack` repo and install into `~/.agents/skills`, linked into `~/.claude/skills`. A repo's own skills (such as `.agents/skills/verify-<app>/`, with a symlink at `.claude/skills/verify-<app>`) live in that repo.

1. Use the harness's skill-authoring skill if it has one (in Claude Code, `skill-creator`). Otherwise follow the shape of a nearby skill in the same repo.
2. Validate the skill: frontmatter has `name` and `description`, referenced files exist, cross-skill links and relative paths resolve.
3. Test cases if structural. Skip if subjective. When the change alters how agents behave, run a before and after eval (`eval.md`).
4. Run **Opening a PR** (`opening-a-pr.md`). Skill and rule changes wait for Isac's go like any other work.

When in doubt, delete. Keep only prose that changes a decision. Tell it to do the thing and skip the reason. Explain only when the rule is confusing without one. Match tone to scope. Point at structural sources (types, READMEs, config) per the **encode-lessons-in-structure** principle (`../../principle-encode-lessons-in-structure/SKILL.md`). Delegate to other skills by path. Don't restate. A workflow you keep hitting but isn't captured → propose a new skill. Add a skill, check or rule only when the same failure shows up twice.

**Reply:** summary of the skill, key design decisions, validation notes.
