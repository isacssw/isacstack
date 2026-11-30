---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Adversaries try to break a change or design, and only findings proven by a run survive."
disable-model-invocation: true
---

# Interrogate

Adversaries try to break a change or a design. A finding counts only when a run proves it. Report the findings. Do not apply fixes.

## Frame

The scope is what the user names. Otherwise it is the branch diff from its merge base with the base branch, through the working tree. Restate the intent in your own words, from the user's message, the commits, the PR description and the acceptance table when the run has one. Ask the user when the intent is unclear.

## Fan out

Run Phase A steps 3 and 4 and Phase B of the [arena](../arena/SKILL.md) skill, with these changes:

- Read the `interrogate reviewers` line in `~/.isacstack/setup.md` in place of `arena runners`. At least one reviewer comes from a provider other than the one that wrote the change. In the personal setup the seats are Claude and Codex, never Antigravity.
- Start each adversary with `delegate_task`, `role: "review"` and `isolation: "worktree"`. A T3 worktree starts from the parent commit and leaves uncommitted edits out. So first put the scope's uncommitted changes where the adversaries can reach them: commit them to a throwaway branch, or save a patch under `/tmp/<repo>-<run-id>/` and tell each adversary to apply it.
- In place of the arena task and rationale, give each adversary the scope, the intent, and this brief:

> Break this change. Prove each finding with a run against the real code, such as a failing test, a repro script, or command output that shows the wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repros in your own worktree. Do not push, open PRs, or write to any outside tool. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Verify each finding per arena Phase F by rerunning its command yourself, on the exact commit under review. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest, including anything a reviewer argued but did not run. Merge findings that share a root cause.

Skip arena Phases C, D, and E. Adversaries find different failures, so the verdict keeps every verified finding, not one adversary's list.

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output, how it breaks the intent, and the adversaries that found it (provider and model). Say "no verified findings" when none survive.
- **Dropped**: for each adversary, the count of dropped findings and why.

Repro scripts and outputs stay in `/tmp/<repo>-<run-id>/`, not in git. During a bald-mode run the PR lists the findings with their proof.
