---
name: correct
description: "Find the mistakes agents keep repeating in this repo and make each one impossible. Try architecture first, then types, then a lint whose error names the fix, then a test or script, and write docs last. Prove each check fails on a real past mistake. Changes open as a PR that waits for Isac's go. Use for 'correct', or when reflect or automate-me finds a repeated mistake."
disable-model-invocation: true
---

# Correct

Isac keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent can't make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repo so a change that looks right from one file is right for the whole repo.

## Find the mistake classes

First, read recent commits, reverts, review comments (people and review bots such as Greptile or CodeRabbit), agent instruction files (`AGENTS.md`, `CLAUDE.md`), and comments that explain workarounds. Add past T3 threads where Isac had to step in ([recall](../recall/SKILL.md) finds them), and the backlog from [reflect](../reflect/SKILL.md) and [automate-me](../automate-me/SKILL.md). Group the mistakes into classes. A class counts once it has happened twice. A mistake seen once is not a class yet: note it, do not add a rule for it.

## Fix each class at the highest level that works

1. **Eliminate it with architecture.** Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Enforce it with types so the bad state can't be written.** If bad code still compiles, add a lint or CI check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Test the behavior, or script the step.** Fix or delete any test that still passes when the behavior it checks breaks, or that fails when only the internals change. Add a test only where it protects a user flow, stops a regression or blocks a bad practice. A step agents keep doing by hand wrong becomes a script or a command in the repo's verify skill.
4. **Write docs or agent rules last, only for judgment calls.** Nothing fails when an agent skips them.

## Fix and prove

Then fix the most frequent classes now, one commit each, in a worktree on a branch. Prove each new check fails on a real past mistake (check out or reapply the bad change and show the error), and passes on the fix. Run the same command locally and in CI. Exceptions go on the offending line with a reason, an expiry date, and Isac's approval.

Open the changes as a PR, ready for review (draft only when it touches a sensitive area: auth, permissions, payments, emails, migrations, infrastructure). Follow the repo's PR conventions. The body lists each class, its evidence, and the proof the check fails on the old mistake. The PR waits for Isac's go before merge. Never push to main.

## Keep the rule table

Last, keep a table in the agent instruction file that pairs each rule with what enforces it. When Isac corrects you, fix the mistake. Add a rule only when the same failure has happened before; otherwise note it in the reflect backlog so the next repeat is caught. If the rule was already there and nothing enforces it, that's a repeat, so fix it at the highest level in the same change. Drop a rule once its mistake can't happen.

**Reply**, short and readable on a phone: each class with its evidence, the level you picked, why a higher level didn't work, and the PR link.
