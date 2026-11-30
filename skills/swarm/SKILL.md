---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use for 'swarm this', or parallel coverage, races, gauntlets, and exploration."
disable-model-invocation: true
---

# Swarm

## Start

Open a todolist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Pick the worker model from the `swarm workers` line in `~/.isacstack/setup.md`, per "Dispatch through T3" in the [arena](../arena/SKILL.md) skill. If the line is missing, use the setup's `workers` line and say so. For a model race, name each arm's provider and model up front. Set each worker's effort for the job, per the Subagents section of the `bald-mode` router (`../bald-mode/SKILL.md`).
4. Give each worker its own writable output when it writes. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Call `orchestrator_capabilities` once per thread if this thread has not yet. Then start all N workers in one message with `delegate_task`, each with `target` set to the step 3 provider and model, `isolation: "worktree"`, and the default `async` mode. Each worker gets its own T3 thread and its own checkout made from the parent commit. Uncommitted edits stay out, so commit or push what the workers need first. Use `isolation: "shared"` only for a read-only worker that must see the parent checkout as it is.

When a worker must start from another branch, say so in the brief and tell it to check that branch out in its worktree.

Every brief stands alone, because a child gets no parent history. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first. Workers push only their own branch, and only when the brief asks. Every gated action in the router (merge, deploy, writes to other tools, messages) stays off for workers.

Do not sleep or poll. Completion wakes you. If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results with `task_status`. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Do not paste raw worker dumps. You own the result: check a worker's claim against its worktree or output before you count it.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used. Keep it short and readable on a phone. Put the full table in a file in `/tmp/<repo>-<run-id>/` and link it.
