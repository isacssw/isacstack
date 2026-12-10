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

### A copy change breaks exact-text assertions found only at film time

- Seen: 2026-12-09, the word cut on isacssw/skiller#5.
- What happened: a pass that rewrote most of the app's strings kept `pnpm check` and the unit tests green, but journeys
  and recorded flows still asserted the old wording. Each one failed separately, the last ones only during a 24-film
  re-record (a drawer source shown as `owner/repo` instead of a URL).
- Change on a repeat: before driving, a script lists every old string a diff removed that a journey or flow still
  asserts, so they get fixed in one pass.
- Skill: create-verification-skill (a helper every verify skill gets).

### A fixture drive screenshot shows the real home path

- Seen: 2026-12-09, the word cut on isacssw/skiller#5.
- What happened: Settings › Agent in a fixture-home drive showed the real agent binary path under the real home folder.
  The screenshot had to be left out of the public PR by hand.
- Change on a repeat: `pr-proof.sh` refuses media whose OCR text, or the PNG's source drive, names the real home folder
  (route to correct).
- Skill: bald-mode, `scripts/pr-proof.sh`.

### A same-provider verdict passed what a cross-provider review blocked

- Seen: 2026-12-10, isacssw/skiller#5 before merge.
- What happened: the head had passed 15 journeys, 24 films and a PASS verdict from a Claude agent that didn't write
  the code. A Gemini review of the whole diff then found a blocker (a second Improve after Apply showed nothing) and
  nine should-fixes, all state and race bugs the drives never reached.
- Change on a repeat: the verdict on a large PR comes from a different provider than the one that wrote it, or a
  cross-provider review of the full diff runs before the verdict.
- Skill: bald-mode, Non-negotiables ("The verdict comes from an agent that did not write the code").
