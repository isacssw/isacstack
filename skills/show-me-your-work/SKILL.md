---
name: show-me-your-work
description: "Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result), kept out of git by default. Ends with a morning audit by a reviewer from another provider. Use for 'show me your work', autonomous or multi-phase runs, or work Isac reviews after stepping away."
disable-model-invocation: true
---

# Show me your work

Keep one canonical log.

## The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.

Copy `references/decision-log-template.tsv` (the header row) to start a clean log. Columns:

- **ts.** ISO8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle drove it, name it here; the log is where principle names belong.
- **evidence.** A link or path that proves it: commit SHA, PR number, `file:line`, T3 thread link, or an artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: `PASS`, `FAIL`, `INCONCLUSIVE`, `tests green`, `reverted`, `pixel-diff 0`, `open`, `waiting on Isac`.

An example, plain-spoken so a reviewer reads it at a glance.

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, /tmp/app-r12/baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	PASS, looks identical, tests pass
2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
2026-05-24T14:05:00Z	council	kept the old date format in exports	Isac away; council picked it 2-0 to avoid breaking imports	T3 thread link, decision note	open, flag in morning report
```

## Logging a row

Write each entry the way you'd tell a teammate what you did. Plain words, concrete actions, no AI speak or abstract jargon (the [unslop](../unslop/SKILL.md) skill applies to log text too).

Use the helper `scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It stamps `ts`, writes the header on first use, strips stray tabs/newlines, and prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote. A bare `printf` appending a row works too, but mind those same bytes if cells come from generated or user-supplied text.

Log decision points and checkpoints, not every action: a fork chosen, a unit completed with its verification result, a pivot or revert with its trigger, a blocker surfaced, a gate fixed, a call that waits on Isac. For loop runs, one row per iteration. Skip the trivial and self-evident.

A council decision made while Isac is away gets phase `council`: the pick, the votes and the reasons, with evidence pointing to the council's results. The morning report flags every such row. A council row never records a gated action as approved.

A run is one agent conversation (one T3 thread), including its later turns and any summary of it. A pickup, a replacement agent, or a new thread starts a new run. When a run adds to a log that already has rows, its first row has phase `start`, and so does its first row after another run's `start` row. So a run that comes back to a log in a later turn first reads the log's last rows to see whether another run wrote since. A `start` row names the `ts` range of the rows before it that this run did not write, and its evidence names this run, such as its T3 thread link. Use phase `start` for nothing else.

## Where it lives

The log is a working artifact, not committed: `decisions.tsv` in the worktree, or `.audit/<task-slug>.tsv` when several efforts run at once, listed in `.git/info/exclude`. Say its path in the thread so a resumed run finds it.

Do not commit it by default. When a reviewer needs the trail to trust the result, attach it to the PR or paste its key rows into the PR body. Commit it only when Isac or the repo asks for that.

## Rules

- Append-only. A wrong call gets a new row that supersedes it. Never edit or delete history.
- Prefer evidence produced by committed scripts over hand-made one-offs (the [encode-lessons-in-structure](../principle-encode-lessons-in-structure/SKILL.md) principle).
- No secrets, env values or private data in any cell.

## Audit the log against the thread

At the end of the run, before handing back, check the log told the truth. Read this run's T3 thread with `t3_thread_read` (`view: "activity"` shows the tools that ran). Read only this run's threads and its child tasks' threads, not unrelated ones. Walk this run's rows against what actually happened. Each stretch of them begins at one of this run's `start` rows, or at the first row if this run created the log, and ends at the next `start` row of another run:

- Check that every row maps to a real decision or action.
- Check that each row's evidence resolves and shows what the row claims.
- A fork, pivot, or abandoned approach that shaped the work but isn't logged is a gap. Add it.

Correct the log, not the story. The audit never edits or removes a row, even an invented one. When a row records neither a real decision nor a real action, or its claim or evidence is wrong, add a row that supersedes it with what actually happened and a pointer that resolves. This audit does not check rows outside this run's stretches. If this run's own work shows one of them is wrong, supersede it like any wrong call.

## Cross-provider review of the trail

Before handing back (for an overnight run, as part of the morning report), start a reviewer through `delegate_task` on a provider other than the one that did the work. Take it from the setup's review or council seats in `~/.isacstack/setup.md`, following "Dispatch through T3" in the [arena](../arena/SKILL.md) skill. In the personal setup that means Codex reviews Claude's work and the other way round; never Antigravity. Self-review is not a substitute. If no other provider is available, say so in the Attention section instead of reviewing it yourself.

Give the reviewer the log path and this run's T3 thread link, and tell it to stay read-only. It reads the trail and the thread, then flags what Isac should pay attention to. Not a redo of the work, a scan for what's suboptimal or risky. Set its effort for the job, per the Subagents section of the `bald-mode` router (`../bald-mode/SKILL.md`).

- Decisions logged with weak or absent evidence.
- Verification steps skipped, claimed without proof in the thread, or INCONCLUSIVE counted as a pass.
- Choices that look risky in hindsight (premature, scope-creeping, papering over a symptom).
- Council decisions, and anything gated that went ahead without Isac's go.
- Gaps Isac would otherwise miss on a casual skim.

Every reply for a run that produced a trail ends with an "Attention" section. Lead with the reviewer's provider and model on its own line (`reviewed by <model>`), then list each flag pointing to specific rows or moments. "No flags" is a valid value. The model name is not. Keep it short enough to read on a phone; the [ketchup](../ketchup/SKILL.md) morning report carries these flags into its action items.

## Reviewing the trail

Read top to bottom, follow the evidence pointers, spot-check. `column -s$'\t' -t decisions.tsv` renders it in a terminal. GitHub renders an attached or committed TSV as a table.

## Composing this skill

Other skills route their audit trail here instead of inventing one. Reference it by name and let it own the format. Don't restate the columns.
