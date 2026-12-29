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

### A rate-limited provider is retried on a sibling model

- Seen: 2026-12-15, SKILLER-37 motion system and themes (T3 thread), and SKILLER-36 the same night.
- What happened: when Antigravity's quota ran out, switching from gemini-4-neon to gemini-4-carbon failed too, because the
  quota covers the whole account, not one model. The council seat and the independent verifier then moved to Codex
  models, so the council had two providers, not three. Isac's fallback order arrived as a message in the night.
- Change on a repeat: bald-mode says a quota error means the whole provider is out. Switch to the next provider in the
  setup's fallback order, record who, from, to and when in the PR, and rerun the named model after its reset if the brief
  named it.
- Skill: bald-mode, Models or the setup file's fallback order.

### An exit animation races a drive's click

- Seen: 2026-12-15, SKILLER-37 (isacssw/skiller#11), the skills journey.
- What happened: toasts gained a slide-out, so the drive clicked Dismiss just as a toast auto-dismissed, and the journey
  went INCONCLUSIVE. Bisecting cost a build per commit before a probe showed the toast-out phase.
- Change on a repeat: create-verification-skill's journey template dismisses transient UI by asserting its hidden state,
  not by clicking it.
- Skill: create-verification-skill (journey template), then the repo's verify skill.

### Tailwind 4 transitions miss translate and scale

- Seen: 2026-12-15, SKILLER-37, the settings toggle.
- What happened: in Tailwind 4, `translate-x-*` and `scale-*` set the separate `translate` and `scale` properties, so a
  `transition-transform` knob jumped without animating. Visual review caught it, and the tests didn't.
- Change on a repeat: a lint in the repo (`scripts/lint-repo.ts`) that flags `transition-transform` beside `translate-*`
  or `scale-*` classes (route to correct).
- Skill: correct.
