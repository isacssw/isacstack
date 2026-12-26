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

### Bald mode asks for a todo tool the harness doesn't have

- Seen: 2026-12-04, a multi-phase plan run in T3 Code.
- What happened: bald mode says to copy the playbook's steps into the todo tool. The session had none, so the steps
  lived only in the agent's head, and the PR said so under Not checked.
- Change on a repeat: "copy its steps into the todo tool, or into `checklist.md` in the run folder when there is none".
- Skill: bald-mode, `SKILL.md` step 3 of Start of every run.

### No way to verify the Linux app

- Seen: 2026-12-04, Linux AppImage stack (isacssw/serra#111 to #116).
- What happened: verify-serra drives the Mac app only, through `sandbox-exec` and `real-click.swift`. Linux QA needed a
  throwaway `qa/` branch with a temporary workflow. It ran `scripts/qa` under `xvfb-run`, openbox and `unshare -n` on
  the `ubuntu-24.04` and `ubuntu-24.04-arm` runners, and the evidence was downloaded as artifacts. Then the branch was
  deleted.
- Change on a repeat: verify-serra gets a Linux section. It runs the same journeys on CI runners, and no Linux machine
  is changed.
- Skill: verify-serra (serra repo, `.agents/skills/verify-serra/`).

### Scripted CHANGELOG edits land under a released version

- Seen: 2026-12-04, same stack.
- What happened: a script added the CHANGELOG lines after the first `###` heading, which was the released alpha.12. Moving
  them under Unreleased took extra commits, because force-push isn't allowed.
- Change on a repeat: a check in `scripts/lint-repo.ts` that a branch adds no lines under a released version (route to
  correct).
- Skill: correct.

### Launch film built in full before the story was agreed

- Seen: 2026-12-26, a launch film run asked to go straight through.
- What happened: a feature tour, then a text-on-black cut, were each finished in full and rejected. The third version
  started from one character and a story that reads with the sound off. A cold reviewer saw a cheap half-size cut before
  the long render, and found black frames and a missing hit sound that contact sheets had hidden.
- Change on a repeat: step 2 asks for a one-sentence story that works with the sound off. Step 4 has a reviewer who
  didn't make the film watch a cheap moving cut before the full render.
- Skill: launch-video, `SKILL.md` steps 2 and 4.
