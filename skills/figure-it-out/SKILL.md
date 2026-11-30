---
name: figure-it-out
description: "Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work Isac reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use for 'figure it out'."
disable-model-invocation: true
---

# Figure it out

When the task matches no playbook in the `bald-mode` router, design one. The deliverable before any code is the workflow itself: a sequence of phases that scales rigor to the task, runs the scientific method, and leaves a decision trail Isac can audit after stepping away.

Bald-mode's routing and gates still hold. First check that no playbook in `../bald-mode/playbooks/` fits; if one does, use it. The router's "when to act, ask or stop" rules apply to every phase you design: reversible work in the task's worktree goes ahead, any write to another tool, message, merge, deploy, force-push, migration or production change waits for Isac's go, and a council never unlocks one.

## Start

Open a todolist whose first item is to read the Principles section of the `bald-mode` router (`../bald-mode/SKILL.md`). Then add the phases below as todos.

## Phase A: Frame

Ground first, then commit. Don't start the run until you can state:

- The definition of done as a falsifiable predicate that ends in PASS or FAIL (the [prove-it-works](../principle-prove-it-works/SKILL.md) principle). A duration is not a finish condition.
- Scope, quantified: rough units and effort, plus the blockers grounding surfaced.
- The rigor level, biased high. One-way doors, sensitive areas (auth, permissions, payments, emails, migrations, infrastructure) and high blast radius get more. Reversible low-stakes steps get less. Rigor is gates and artifacts, not "try harder".
- Which steps hit a gate, so the plan stops there and asks instead of stalling later.

Present the framing and tradeoffs before committing to a long run. Reversible work proceeds (the [never-block-on-the-human](../principle-never-block-on-the-human/SKILL.md) principle), but a multi-hour run earns one checkpoint. When Isac is away, an important reversible call goes to a council of the setup's seats, and the pick, votes and reasons go in the decision log.

## Phase B: Design the workflow

Decompose into atomic, independently-landable units. Sequence riskiest-unknown-first. Scaffold and verification come before features (the [foundational-thinking](../principle-foundational-thinking/SKILL.md) principle).

- Build the verification harness before the work, with the baseline captured from the pre-change state, so the check reads as "old value vs new value". Use the repo's verify skill (`.agents/skills/verify-<app>/`); if there is none, build it first with `create-verification-skill`. Before and after runs use the same script and data.
- For one-way-door design decisions, run the [architect](../architect/SKILL.md) skill (it runs [arena](../arena/SKILL.md)). Skip it for mechanical work whose shape is already concrete. A second arena over a settled design is over-engineering (the [laziness protocol](../principle-laziness-protocol/SKILL.md)).
- Decide what fans out. Parallelize only across seams, and give each worker its own worktree through `delegate_task` with `isolation: "worktree"` (the [separate-before-serializing-shared-state](../principle-separate-before-serializing-shared-state/SKILL.md) principle). Don't over-fan. Pick each worker's model from `~/.isacstack/setup.md` and its effort per the Subagents section of the router.
- For large work, shape the phases with the [multi-phase plan](../bald-mode/playbooks/multi-phase-plan.md) playbook once the design settles.
- Write the designed phase list down, in the thread and the decision log. That list is what Isac reviews.

Then execute the design. Add its steps to the todolist as concrete items between the Phase C and Phase D entries. Run each under the Phase C loop discipline, and weave the Phase D log through them, a row as each step lands, rather than saving the whole trail for the end.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advanced, revert it if it didn't. Apply the [sequence-verifiable-units](../principle-sequence-verifiable-units/SKILL.md) principle, verifying each unit before starting the next instead of batching checks at the end.

- Verify by inspecting the artifact, never a self-report. When something passes too easily, suspect the observation method before the system.
- Pair delegated work with a judge that did not write it. If a worker games the gate, reset and harden the contract. If the gate itself is wrong, fix the gate in its own change rather than routing around it.
- A verdict is PASS, FAIL, or INCONCLUSIVE. INCONCLUSIVE is not a pass. Don't hide a negative.
- Stop rules: no reproduction, no fix. Three failed fixes for one cause stops the run. Two failed fixes that rest on one assumption: test that assumption before trying again. When stuck after a real effort, stop and write why.

## Phase D: Keep the audit trail

Log the run via the [show-me-your-work](../show-me-your-work/SKILL.md) skill. The log lives in the worktree, outside git. figure-it-out's work is usually ambitious enough that Isac needs the trail to trust it, so attach the log to the PR or paste its key rows in the PR body. Commit it only if Isac or the repo asks for that.

## Phase E: Verify and hand back

Check the whole against the Phase A predicate on the real product, not just the harness. Run output (videos, screenshots, logs, reports) goes to `/tmp/<repo>-<run-id>/` and is attached to the PR, never committed. Encode any recurring correction as a gate, a lint rule, a check, or a script (the [encode-lessons-in-structure](../principle-encode-lessons-in-structure/SKILL.md) principle, and the [correct](../correct/SKILL.md) skill).

The run ends at a PR ready for review, or a draft for sensitive areas. Merge waits for Isac's go.

**Reply**, short and readable on a phone: the playbook you designed, the rigor level and why, where the decision log is, what's verified against the predicate, what was not checked, and what's still open or waiting on Isac.
