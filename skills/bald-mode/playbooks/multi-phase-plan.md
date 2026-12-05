### Multi-phase or multi-PR plan

**You own the plan, not the code. The plan is a checklist an owner runs box by box and Isac audits from the evidence.** The plan is the deliverable. Do not implement.

1. When the change is one or two files with an obvious approach, skip the plan. Say so and stop.
2. Settle open questions by prototype before you write, per `prototype.md`. Ask Isac only about a product or preference call that no run can settle.
3. Write the plan file. Open with what changes, the PR ids in landing order, and the dependency graph, which says which PRs are independent and branch from trunk, which wait for which, and the files each may touch. Then one section per PR. One PR is one change with its own evidence (**sequence-verifiable-units**, `../../principle-sequence-verifiable-units/SKILL.md`). Each section has checkboxes for what it depends on, the files it edits, the one change it builds, the result you see, and its verification. Mark PRs that touch sensitive areas (auth, permissions, payments, emails, migrations, infrastructure); they open as drafts.
   Before you write a PR's change, trace the code it touches: what it imports, what it reads from disk, what it spawns, and what environment it passes on. Write the change from that trace, not from a function's name. A change that sounds right but skips a path fails the review, and each fix round finds the next layer.
4. Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Each live box drives the real surface with a concrete scenario and a pass predicate, through the repo's verify skill where one exists. The perf box names the metric, the probe, the trunk baseline measured first, and the number that fails. A PR that changes an interaction waits for Isac's review before merge, and every merge waits for his go.
5. Hand back the plan path and stop. Execution starts on Isac's explicit go.

**Reply:** the plan path, the PR ids with their dependencies and the review-gated set, and what stays unproven.
