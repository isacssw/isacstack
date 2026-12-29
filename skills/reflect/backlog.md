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

### Installed skills ran behind isacstack's main

- Seen: 2026-12-15, Skiller perf run (isacssw/skiller#10).
- What happened: `~/.agents/skills` links into a local isacstack checkout that was four commits behind `origin/main`.
  bald-mode's `pr-proof.sh` there still lacked the video fix from #13, so it reported 0/2 video players, and the
  agent rewrote the PR body by hand and drafted the same fix again before finding it on main.
- Change on a repeat: bald-mode's start of run compares the linked checkout with `origin/main` and says so when it
  is behind, without pulling a checkout that has local changes.
- Skill: bald-mode, `SKILL.md` Start of every run.

### Journey screenshots show this Mac's user and host name

- Seen: 2026-12-15, Skiller perf run (isacssw/skiller#10), verify-skiller `team-evals` journey.
- What happened: Settings › Team › Devices names the paired device after the real user and host
  ("<user> on <host> (this Mac)"), so the drive's screenshots carry them. The agent caught it before attaching the shot
  to the public PR.
- Change on a repeat: the drive sets the device name to a fixture value (an env override the app reads for drives), or
  `pr-proof.sh` gains a check against the machine's own user and host names.
- Skill: verify-skiller (skiller repo, `.agents/skills/verify-skiller/`), or bald-mode `scripts/pr-proof.sh`.

### `lint:private:history` flags commits a branch doesn't carry

- Seen: 2026-12-15, Skiller perf run (isacssw/skiller#10), before the first push.
- What happened: the history scan walks every local ref, so 18 hits came from old local branches and the archive, none
  in the branch being pushed. The agent had to map each blob to a commit to show the push was clean.
- Change on a repeat: the scan takes a range (`origin/main..HEAD`) for a push, and keeps the all-refs mode for audits.
- Skill: correct (skiller repo, `scripts/scan-private.ts`).
