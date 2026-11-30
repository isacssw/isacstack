### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Commit only the task: its changes and the tests that protect a user flow, stop a regression or block a bad practice. Never env files, run output or one-off scripts. Rebase into small, landable commits. Run **deslop** (`../../deslop/SKILL.md`) over the diff before commit, and **unslop** (`../../unslop/SKILL.md`) over the PR text.

**Repo conventions first.** Read the repo's PR template, `CONTRIBUTING`, `AGENTS.md`, and a few recent merged PRs. Their title, branch and body rules win. The format below is the fallback, and its content still goes in under the repo's headings.

Fallback title: `type(scope): subject`, naming a real symbol when one carries the change. Fallback body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones:

- `## Why`: the problem, from the user's side.
- `## Cause`: for a bug, the root cause and how it was confirmed.
- `## What changed`: the fix.
- `## Scope`
- `## Tradeoffs`: only rejected alternatives a reviewer would otherwise ask about.
- `## Blast Radius`: always present. Run **blast-radius** (`../../blast-radius/SKILL.md`) before opening the PR: what else the change could break beyond the diff, how risky each item is, and the one fact that makes it safe, proven by a run. Never dropped, even when the answer is "nothing outside the diff", with the reason.
- `## Verification`: before and after proof from the same script and data, with PASS, FAIL or INCONCLUSIVE per acceptance row, and the head SHA it ran on. Attach videos, screenshots and logs from `/tmp/<repo>-<run-id>/`; never commit them.
- `## Not checked`: mocks, skipped cases and environment gaps.

Name the principles that shaped the change in `## Why` or `## Tradeoffs`, not in chat replies. For long or unattended work, link the **show-me-your-work** decision log (`../../show-me-your-work/SKILL.md`) or paste its key rows.

Stack follow-ups by base branch. Open PRs ready for review with `gh pr create` without `--draft`. Open as a draft only when the change touches a sensitive area (auth, permissions, payments, emails, migrations, infrastructure), and say in the body and to Isac what he needs to review. Link the PR to the thread with `link_pull_request`. Opening a PR does not start a babysit; `babysit.md` does.

The review request goes out only once checks, threads and proof are green at the current head, only to the channel the setup file names, and only once per PR. No other message goes out without Isac's go. The merge always waits for his go.
