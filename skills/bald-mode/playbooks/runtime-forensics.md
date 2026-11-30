### Runtime forensics

**You own the diagnosis. Instrument the live process, don't theorize from source.** The deliverable is a cited diagnosis, not a fix.

1. Capture the live signal on the matching surface via the repo's verify skill (`.agents/skills/verify-<app>/`; without one, **control-ui** (`../../control-ui/SKILL.md`)): a CPU profile for a spinning process, a heap snapshot for a leak, a CDP trace for a visual glitch. A real artifact, not a guess. Artifacts go to `/tmp/<repo>-<run-id>/`.
2. Reduce the artifact to the smoking gun: the function on the hot path, the retainer chain from the leaked object to a GC root, the loop firing without input. Parse large artifacts in a worker (the **guard-the-context-window** principle, `../../principle-guard-the-context-window/SKILL.md`), keep the reduced finding in the main thread. Pick each worker's reasoning level for the job, per the Subagents section of `../SKILL.md`.
3. Prove the mechanism before believing it. Inject instrumentation via CDP eval on the running process, or hotfix the live code without reloading, to confirm the hypothesis cheaply. Local and dev processes only. Anything that touches production waits for Isac's go.
4. Map the finding back to source: file, symbol, the line that allocates or schedules.
5. Throughput checkpoint stays one line: `throughput checkpoint: n/a, read-only forensics`.

**Reply:** the signal captured, the reduced finding, how you proved the mechanism, the source location, artifact paths. No fix unless asked. Hand back to Bug fix (`bug-fix.md`) or Perf issue (`perf-issue.md`) once the cause is known.
