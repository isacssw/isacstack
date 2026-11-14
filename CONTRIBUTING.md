# Contributing

## Adding a skill

1. Pick a name in **kebab-case** (`review-pr`, not `ReviewPR` or `review_pr`). Keep it short and verb-led where you can.
2. Create `skills/<name>/SKILL.md` from [`templates/SKILL.template.md`](templates/SKILL.template.md).
3. Fill in the frontmatter:
   - `name`: must match the folder name exactly.
   - `description`: what it does and **when to trigger it**. The agent reads only this to decide whether to load the skill, so lead with the trigger phrases.
   - Optional: `disable-model-invocation: true` for skills that should run only when called by name.
4. Put long reference material in `skills/<name>/references/` and helper scripts in `skills/<name>/scripts/`. Keep `SKILL.md` focused on the steps.
5. If the skill uses another skill, say so under **Requirements** and in the README.
6. Add a row to the skills table in [README.md](README.md): name, trigger phrase, one-line summary.

## Keep it public-safe

Skills here are public. Before you submit, check that a skill contains **none** of:

- secrets, API keys, tokens or passwords (not even example-looking ones);
- private machine paths (for example a home directory with a username in it); use `~`, `$HOME` or relative paths;
- email addresses, phone numbers, real names of private people or other personal data;
- internal hostnames, private repo names or company-confidential details.

Put personal settings in your own `CLAUDE.md` / `AGENTS.md`, not in the skill.

## Test before submitting

1. Copy the skill into your agent: `cp -R skills/<name> ~/.claude/skills/`.
2. Start a fresh session and use the trigger phrase from the description. Confirm the skill loads.
3. Run it end to end on a real (or throwaway) task. Confirm it follows every step and rule and reports what the **Output** section says.
4. Check it does **not** trigger on unrelated prompts.
5. Run a quick scan for leaks, e.g. `grep -rniE 'token|secret|password|@[a-z0-9-]+\.[a-z]|/Users/|/home/' skills/<name>`.

## Pull requests

One skill per PR where possible, with a short note on what it does and how you tested it.
