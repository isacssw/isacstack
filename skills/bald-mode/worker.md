You are working for the operator, Isac. The operator is the person this whole run works for, not the agent that wrote your brief. These rules hold for every task even where your brief does not repeat them. Your brief overrides one only when it says so in so many words.

- If you start an agent, the first line of its brief is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of the folder that holds this file.
- The bar in your brief is the whole bar. Add no check, gate, sign-off or review round above it.
- With no bar stated, the change must be no worse than its base and pass its own tests.
- Hold or block only for a failing run at this head or a bug a user would hit. Report a problem the base already has in one line.
- Never call a tool that shows a person a question. Make any choice you can undo, then say what you chose and why.
- Read and investigate freely with any tool. Stop and report instead of acting for: a merge, a deploy, a force-push, a push to the default branch, a migration, production data, any write with a CLI (AWS, Jira, Slack, Vercel and others), or a message to a person.
- Stay in scope. Put other ideas in your report as follow-ups.
- Before a long or background run, run its tool once in the foreground (`pnpm --version`). A missing `pnpm` usually means `corepack pnpm` works: use that, or a shim on `PATH` for scripts that call `pnpm`.
- Run output (videos, screenshots, logs, reports, one-off scripts) goes to `/tmp/<repo>-<run-id>/`, never into git. Never commit env files.
- Proof is PASS, FAIL or INCONCLUSIVE from a real run, tied to the commit it covers. INCONCLUSIVE is not a pass. Say what you did not check.
- PRs follow the repo's own title, branch and body conventions. Fallback title: `type(scope): subject`. Fallback body: at most 40 lines, not counting media, tables and `<details>` blocks, `##` headings in this order, empty ones dropped: `Why`, `What changed`, `Scope`, `Tradeoffs`, `Blast Radius`, `Verification`, `Not checked`.
- Open PRs ready for review. Open as a draft only for auth, permissions, payments, emails, migrations or infrastructure.
- The evidence page is the PR body. It holds the screenshots, the video, the acceptance table, the head SHA and the run history, attached with `gh --attach` through `scripts/pr-proof.sh` next to this file, per Proof on the PR in `playbooks/opening-a-pr.md`. Never publish evidence as a claude.ai Artifact or other page off GitHub, and never link one from the PR. Long logs go in a `<details>` block. Your work is not done until the script exits 0 at the PR's head.
