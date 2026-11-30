### Eval

**You own the experiment design. Plan, blind, run, synthesize.**

Use it for any change to a prompt, skill, playbook or knowledge base: the change needs a before and after eval, and the result goes in the PR on `isacstack` or the repo.

**Non-negotiables for blinding:**

- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in any directory, file, or prompt the candidate sees.
- The candidate prompt looks like an organic user request. State the goal, not the meta.
- No chain-eliciting cues. Don't ask the candidate to list which skills, principles, or files they applied. Ask for design notes generally and grade chain-following from code shape, not self-report.
- Sanitize directory and slug names. Use project-shaped names a user might pick.
- Don't tell the candidate other candidates exist.
- The judge can know it's judging but sees outputs by sanitized label only, never by model name.
- Comparing two variants: one judge scores both sets in a single pass on one scale, blind to which set each came from.

**Steps:**

1. **Frame.** State what variant is under test and what behavior counts as success. Write the rubric (3-6 concrete criteria) for the judge only. Hold it back from candidates.
2. **Set up sanitized environments.** Per-candidate working dir with the variant in place. Plant any context an organic task would have: a project skeleton, the skills the candidate would naturally read. Put the dirs under `/tmp/<repo>-<run-id>/`, never in git.
3. **Author one organic prompt.** What a user would type. No leakage of what's being measured.
4. **Spawn N parallel candidates** on different providers per the **arena** skill's Phase B (`../../arena/SKILL.md`). Each is a T3 `delegate_task` with `isolation: "worktree"` or its own sanitized dir, with provider, model and options from the setup file's roles (`~/.isacstack/setup.md`). Call `orchestrator_capabilities` once per thread before the first `delegate_task`. Same prompt to each. Pick each child's effort for the job, per the subagent rules in `../SKILL.md`. An agent that only dispatches, polls, or packs results runs on the cheapest role's model from the setup file at low effort.
5. **Spawn one blinded judge** from a different provider per the **arena** skill's Phase C. Judge sees outputs by sanitized label and the rubric, never a model name.
6. **Verify the chain from threads, not self-report.** Each candidate ran as a T3 thread. Read it with `t3_thread_read` (find it with `task_status` or `t3_thread_search`). Read only the candidates' own threads, never unrelated threads. Look at which files each candidate actually opened. Grade chain-following from the files it really read plus the shape of the code, never from the candidate's own claims.
7. **Read every candidate output yourself** end to end. Compare to the judge's verdict. Disagreement means a model is biased or the rubric is ambiguous. Synthesize.

**Reply:** variant under test, rubric, per-candidate notes, judge's verdict, your synthesis, and a recommendation for whether to promote the variant. Promoting it is a PR that waits for Isac's go.
