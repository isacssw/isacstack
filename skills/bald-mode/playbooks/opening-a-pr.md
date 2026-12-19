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
- `## Verification`: before and after proof from the same script and data, readable on GitHub without leaving the PR. See **Proof on the PR** below.
- `## Not checked`: mocks, skipped cases and environment gaps.

Name the principles that shaped the change in `## Why` or `## Tradeoffs`, not in chat replies. For long or unattended work, link the **show-me-your-work** decision log (`../../show-me-your-work/SKILL.md`) or paste its key rows.

**Proof on the PR.** The evidence page is the PR's `## Verification` section, built in the PR body with the files attached through `gh --attach`. Never publish it as a claude.ai Artifact or any other page off GitHub, and never link one from the PR, even when your harness offers to publish finished work. `pr-proof.sh` refuses a body that links one. The same before and after screenshots side by side, the video and the tables go in the body. `## Verification` holds:

- `Proof head: <sha>` on one line: the head the proof ran on.
- The acceptance table: header cells `Before` and `After`, one row per thing that must be true, PASS, FAIL or INCONCLUSIVE in every row.
- Before and after screenshots and video, inline. A change with nothing to film (CLI output) gets a `No video:` line with the reason and screenshots of the output. A change with nothing to show at all (docs) gets a `No media:` line.
- Every captioned or narrated video has been watched by an agent that didn't make it. That agent pulls frames (about 4 fps), checks each caption against the screen under it, and checks the last seconds for teardown. A green run proves only its assertions, not the video. Re-record what it flags.
- The run history: one row per run, with header cells `HEAD` and `Tree` (what it built: old code, the fix uncommitted, the committed head) and the verdict. Put a long one in a `<details>` block in the body, never only in a later comment.

Media, tables and `<details>` blocks don't count toward the 40-line limit.

To put the proof on the PR:

1. Write the body to `/tmp/<repo>-<run-id>/pr-body.md`, next to the run output. Reference each file by its path from there: `![after](./after.png)`, `![after video](./after.mp4)`.
2. Open the PR with a one-line body, `gh pr create --body "Proof follows."`, so the head exists.
3. Run `../scripts/pr-proof.sh <pr> /tmp/<repo>-<run-id>/pr-body.md`. Add `--no-video "<reason>"` or `--no-media "<reason>"` when that fits. The script refuses a body that misses any item above or names another head. It then uploads the files with `gh pr edit --attach` to GitHub's user attachments, so nothing goes into git, and checks that GitHub renders every image and video player. Exit 0 is the only pass. The PR is not ready, and the report to Isac does not call it done, until the script exits 0 at the current head.
4. The script needs gh 2.99 or newer for `--attach`. On an older gh, run `brew upgrade gh` and rerun step 3.
5. If gh still cannot upload (exit 3), post the `pr-body.fallback.md` it writes and hand Isac the file paths it prints, to drag into the PR description. Say so in your report. Once the files are in, save the PR body to the run folder, drop the `Media: waiting on Isac` line, and run step 3 on that file.

Attached files are as visible as the repo. On a public repo anyone can open them. Film only seeded or fixture data, never a real workspace, account or token.

Stack follow-ups by base branch. Open PRs ready for review with `gh pr create` without `--draft`. Open as a draft only when the change touches a sensitive area (auth, permissions, payments, emails, migrations, infrastructure), and say in the body and to Isac what he needs to review. Link the PR to the thread with `link_pull_request`. Opening a PR does not start a babysit; `babysit.md` does.

Right after `gh pr create`, and before trusting `gh pr checks`, run `gh pr view <pr> --json mergeable`. GitHub runs no `pull_request` checks on a `CONFLICTING` PR, so `gh pr checks` says "no checks reported" instead of failing. Base moved while you worked: merge the base into the branch (never rebase and force-push), rerun the proof at the new head, and say so in the PR.

The review request goes out only once checks, threads and proof are green at the current head, only to the channel the setup file names, and only once per PR. No other message goes out without Isac's go. The merge always waits for his go.
