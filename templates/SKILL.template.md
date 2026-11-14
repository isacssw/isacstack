---
name: skill-name
description: One or two sentences on what this skill does and when to use it. Name the phrases that should trigger it, e.g. "Use when the user says 'ship it' or asks to ...".
---

<!--
Copy this file to skills/<skill-name>/SKILL.md and fill it in.
- `name` must match the folder name (kebab-case).
- `description` is what the agent reads to decide whether to load the skill: lead with when to use it.
- Optional frontmatter: `disable-model-invocation: true` if the skill should only run when invoked by name.
- Delete this comment and any section you don't need.
-->

# Skill Name

One paragraph: what this skill achieves and the outcome the user gets.

## When to use

- Situations or trigger phrases that should load this skill.
- When **not** to use it, if it is easy to confuse with something else.

## Requirements

- Tools, CLIs or other skills this one depends on (e.g. an authenticated `gh`).

## Steps

1. First thing the agent does.
2. Next step. Be concrete: commands, files, checks.
3. How the agent knows it is done.

## Rules

- Hard constraints: what the agent must never do while running this skill.

## Output

What the agent reports back when it finishes.
