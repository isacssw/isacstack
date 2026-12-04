# Reflect backlog

Failures seen once. Each waits here for a second sighting, which turns it into a rule, a check or a skill edit
(reflect's "Twice, then a rule"). Reflect and automate-me read this file before deciding a finding is new.

One entry per failure: the date seen, where (a T3 thread, PR or issue), what went wrong, the change it would earn on a
repeat, and the skill that change would land in. On a repeat, add the second pointer, make the change, and delete the
entry in the same PR. Drop an entry that no longer applies.

## Entries

### Review verdict returned before the head's CI finished

- Seen: 2026-12-02, review of isacssw/serra#105 (a contributor PR, verdict asked for so the owner could approve).
- What happened: the code review, `pnpm check` and the full tests all passed locally, but the `check` and `app` jobs were
  still running on the head, and `app` is the only packaged-app smoke test. The verdict came back INCONCLUSIVE for that
  reason alone, and the coordinator had to read CI again before the go. CI went green later.
- Change on a repeat: the coordinator starts a review verifier only once the head's CI has settled, or keeps the
  pending jobs as a gate it checks itself before the go, so a verifier (a delegated child, which never watches a PR)
  doesn't spend its verdict on CI timing.
- Skill: bald-mode, `playbooks/shipping.md` step 1.

### Non-blocking review findings left only in the verdict

- Seen: 2026-12-02, review of isacssw/serra#105.
- What happened: the verdict listed two minor behaviour issues that didn't block merging. They lived only in the
  reply, so once the PR merged nothing tracked them.
- Change on a repeat: a review that passes with notes lists each note as a ready-to-file follow-up issue (title and
  body), and the coordinator files them after the merge, with the owner's go when filing is outward-facing.
- Skill: bald-mode, `playbooks/shipping.md` (`PASS+NOTES`).

### Bald mode asks for a todo tool the harness doesn't have

- Seen: 2026-12-04, isacssw/serra#109 (the Linux and Windows plan, run in T3 Code).
- What happened: bald mode says to copy the playbook's steps into the todo tool. The session had none, so the steps
  lived only in the agent's head, and the PR said so under Not checked.
- Change on a repeat: "copy its steps into the todo tool, or into `checklist.md` in the run folder when there is none".
- Skill: bald-mode, `SKILL.md` step 3 of Start of every run.
