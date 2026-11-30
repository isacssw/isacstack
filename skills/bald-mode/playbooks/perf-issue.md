### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

1. Capture a baseline trace via the repo's verify skill (`.agents/skills/verify-<app>/`; without one, **control-ui** (`../../control-ui/SKILL.md`)). Vet the baseline, and each later number, with the **benchmark-checklist** skill (`../../benchmark-checklist/SKILL.md`). Keep the script and data so the post-fix run uses the same ones.
2. Trace the code to ground hypotheses. Don't claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, `architect` (`../../architect/SKILL.md`) first. Build it yourself, or hand it to a worker through T3 `delegate_task` with the perf-issue role's provider, model and options from `~/.isacstack/setup.md`. Pick each worker's reasoning level for the job, per the Subagents section of `../SKILL.md`. Review the diff. Capture a post-fix trace with the same script and data.
   Apply the **sequence-verifiable-units** principle (`../../principle-sequence-verifiable-units/SKILL.md`), verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff). "Inconclusive" or wrong-surface is not a pass. Flag it. Artifacts go to `/tmp/<repo>-<run-id>/`, never into git.
5. Cite the measurement in the PR, and say what was not measured.
6. Run **Opening a PR** (`opening-a-pr.md`).

For sustained improvement against a metric rather than a one-off fix, use the Hillclimb playbook (`hillclimb.md`).

**Reply:** baseline number, post-fix number, delta, artifact path.
