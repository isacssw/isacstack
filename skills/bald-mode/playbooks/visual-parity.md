### Visual parity

**You own pixel-exact equivalence. The baseline is the spec. You do not touch it.** Equivalence is verified by image diff, not by eye.

1. Establish the baseline first, before any migration: a visual regression harness that screenshots the current component across its states, plus the target when matching two implementations. No baseline, no parity claim. A blocking prerequisite, not a follow-up.
2. Anti-shortcut clauses, stated and held: no harness modifications, no baseline tampering, no component restructuring to make a diff pass. If the baseline looks wrong, stop and ask Isac, don't edit it.
3. Migrate one component at a time. Parallelize across worktrees, one owner per component (T3 `delegate_task` with `isolation: "worktree"`; the **separate-before-serializing-shared-state** principle, `../../principle-separate-before-serializing-shared-state/SKILL.md`). Shared primitives migrate first as a blocking phase.
4. Verify each component against its baseline via image diff on the matching surface via the repo's verify skill (`.agents/skills/verify-<app>/`; without one, **control-ui** (`../../control-ui/SKILL.md`)). A nonzero diff is a fail. Investigate the pixel delta. Loop per component until the diff is zero, with the harness's loop or wake feature or a T3 scheduled task for long runs. Never sleep-poll. Screenshots and diffs go to `/tmp/<repo>-<run-id>/`, never into git.
5. Run **Opening a PR** (`opening-a-pr.md`) per component or per safe batch.

**Reply:** components migrated, the diff result for each, the baseline harness location, what's left.
