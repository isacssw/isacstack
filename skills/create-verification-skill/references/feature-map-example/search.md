# Search notes

Search lets a user find notes by title or body text, inspect a matching note, and distinguish no matches from an unavailable search.

## Sub-features

- `search-open` opens search from each supported browser entry point.
- `search-match` returns title and body matches without changing note data.
- `search-open-result` opens a result in the note editor.
- `search-empty` shows a complete empty state for a query with no matches.
- `search-clear` removes the query and restores the recent-notes view.
- `search-cli` returns the same matching notes from the terminal.

## How to get to it (user POV)

- Choose the `Search` button in the browser toolbar.
- Press `/` in the browser while focus is outside an editable field.
- Run `notes search <query>` in a terminal.

## Driving it with control-notes

Preconditions:

- `control-notes doctor` prints `doctor: ok`.
- The disposable data directory contains `Quarterly plan` with body text `Draft budget`. If it does not, the journey records `assert.inconclusive('seed note missing')` and stops.

Run the browser steps with `control-notes drive journeys/search.mjs --label after`. Each bullet is one step of that journey.

- **Toolbar entry.** Choose the `Search` button. `page.getByRole('button', { name: 'Search' }).click()`. Assert a dialog named `Search notes` is visible with focus in its searchbox.
- **Keyboard entry.** Close the dialog, focus the page, and press `/`. `page.keyboard.press('/')`. Assert the same dialog is visible and the page did not insert a slash.
- **Title match.** Type `quarterly`. `getByRole('searchbox', { name: 'Search notes' }).fill('quarterly')`. Assert the `Search results` list contains `Quarterly plan` and does not contain `Grocery list`.
- **Body match.** Replace the query with `budget`. Assert the result `Quarterly plan` stays visible with a body-match excerpt.
- **Open result.** Choose `Quarterly plan`. `getByRole('link', { name: 'Quarterly plan' }).click()`. Assert the dialog is hidden and the editor heading reads `Quarterly plan`.
- **Empty state.** Reopen search and enter `volcano`. Assert a status named `No matching notes` is visible after search completes.
- **Clear query.** Choose `Clear search`. Assert the searchbox is empty and the `Recent notes` region replaces the result list.
- **CLI match.** From a terminal: `notes search "quarterly" --format json > /tmp/notes-$RUN_ID/search-cli.json; echo $?`. Exit code `0`, and the JSON has one object whose title is `Quarterly plan`.
- **CLI miss.** `notes search "volcano" --format json`. Exit code `0` and stdout is `[]`.
- **Proof.** With results showing, call `snapshot('results')` and `shot('results')`. Both identify Notes, the query, and `Quarterly plan`. The video shows each entry point.

## Gotchas

- Pressing `/` while the editor or searchbox has focus inserts text instead of opening search.
- Results update after a short debounce. Wait for the results list or empty status with `assert.visible`, not a fixed sleep.
- Archived notes are excluded unless the user enables `Include archived`.
- The CLI defaults to human-readable output. Use `--format json` for stable assertions.
- Opening a result changes browser state. Reopen search before proving another query.
