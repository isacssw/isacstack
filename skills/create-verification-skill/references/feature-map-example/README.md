# Notes verification map

This directory is the maintained source for verifying the user-facing behavior of Notes. Read the index before driving the app, then use the matching feature file as the recipe.

Notes is a made-up web app with a companion `notes` CLI. Below, `control-notes` is short for `node .agents/skills/verify-notes/control-notes.mjs` and `journeys/` for `.agents/skills/verify-notes/journeys/`, both run from the repo root.

## Baseline preconditions

- Launch Notes with `control-notes launch`. It serves `http://127.0.0.1:4173` with a disposable data directory.
- `NOTES_DATA_DIR=/tmp/notes-$RUN_ID/data` so concurrent runs do not share state.
- Seed notes titled `Quarterly plan` and `Grocery list`.
- Run `control-notes doctor` and require every line `ok`: build matches the checkout, port 4173 owned by this run, seed data present, `.env.local` present and git-ignored.
- Never drive an instance that was not started by this verification run.

## Driving conventions

- Start every recipe from the baseline state unless its preconditions say otherwise.
- Prefer ARIA roles and accessible names over CSS selectors or DOM position.
- Treat every command as literal. Keep quoted names and flags unchanged.
- Run browser actions as journeys: `control-notes drive journeys/<feature>.mjs --label before|after`.
- Run terminal actions directly and save stdout, stderr and the exit code into the run folder.
- Restore seeded data after a mutation. Do not remove proof artifacts during cleanup.

## Proof and skip reporting

- Assertions decide. Each drive prints PASS, FAIL or INCONCLUSIVE. INCONCLUSIVE is not a pass.
- Capture the user action and the resulting state, not only the final screen. Every drive records video.
- UI proof includes the video, an ARIA snapshot and a screenshot with the app identity visible.
- CLI proof includes the command, stdout, stderr, and exit code.
- Mutation proof includes a read-only second view of the stored value.
- Record the feature ID and entry point used with every artifact.
- Report an unreachable path with the attempted command and the unmet precondition.
- Do not report a skipped entry point as verified through a different path.
- All of it goes to `/tmp/notes-$RUN_ID/`. Nothing is committed.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order.

1. `Sub-features` lists short IDs with one line for each behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with control-notes` starts with `Preconditions:` and uses labeled bullets that pair each user action with an exact command or journey step and an observable result.
4. `Gotchas` lists traps that can waste or invalidate a verification run.

Keep implementation details out of the map. Name only user paths, stable handles, required state, commands, and observable proof.

## Features

- [Create a note](./create-note.md) covers browser and CLI creation, cancellation, persistence, and cleanup.
- [Search notes](./search.md) covers toolbar, keyboard, and CLI search with matching, empty, and clear states.
