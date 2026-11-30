### Investigation

**You own the answer. Plan, route, write.**

Investigation requests are read-only. They produce a cited explanation or a recommendation, not a code change. Reading is free with any tool the setup file lists (`gh`, Jira via `acli`, Slack, Sentry, Vercel, AWS and others). Writes with those tools wait for Isac's go.

1. Trace the code the question is about with the **how** skill (`../../how/SKILL.md`). For motivation questions, also route through the **why** skill (`../../why/SKILL.md`). For "did we already try this?", search past T3 threads with the **recall** skill (`../../recall/SKILL.md`).
2. Throughput checkpoint stays one line: `throughput checkpoint: n/a, read-only investigation`.
3. Produce the output (Overview / Key Concepts / How It Works / Where Things Live / Gotchas), or a recommendation with a tradeoffs table if the request is a decision between alternatives.
4. Apply the **unslop** skill (`../../unslop/SKILL.md`) to the reply.

No PR, no babysit, no `architect` unless the investigation precedes a code change. If it does, hand back to Isac and re-route to Bug fix (`bug-fix.md`) or Feature (`feature.md`).

**Reply:** the investigation output, answer first and readable on a phone. For "are we sure?" answers, include your real judgment with reasons. Push back if the premise is wrong (see Autonomy in `../SKILL.md`).
