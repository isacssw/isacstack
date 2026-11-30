# Create a note

Create note lets a user save a titled note from the browser or CLI, cancel an unfinished draft, and confirm the saved note from a second user-facing view.

## Sub-features

- `create-open` opens a blank editor from each browser entry point.
- `create-save` persists a title and body.
- `create-cancel` discards an unfinished browser draft.
- `create-cli` creates the same note shape from the terminal.

## How to get to it (user POV)

- Choose the `New note` button in the browser toolbar.
- Press `n` in the browser while focus is outside an editable field.
- Run `notes create --title <title> --body <body>` in a terminal.

## Driving it with control-notes

Preconditions:

- `control-notes doctor` prints `doctor: ok`.
- No note is titled `Release checklist`.

Run the browser steps with `control-notes drive journeys/create-note.mjs --label after`. Each bullet is one step of that journey.

- **Open editor.** Choose `New note`. `page.getByRole('button', { name: 'New note' }).click()`. Assert a form named `Note editor` is visible with focus in the `Title` textbox.
- **Keyboard entry.** Close the editor, focus the page body, press `n`. `page.keyboard.press('n')`. Assert the same `Note editor` form is visible.
- **Enter content.** Type the title and body. `getByRole('textbox', { name: 'Title' }).fill('Release checklist')` and `getByRole('textbox', { name: 'Body' }).fill('Tag and publish')`. Assert the `Save note` button is enabled.
- **Save note.** Choose `Save note`. Assert a status named `Note saved` is visible and the heading reads `Release checklist`.
- **Confirm persistence.** Return to the note list and reopen the note: `getByRole('link', { name: 'All notes' })`, then `getByRole('link', { name: 'Release checklist' })`. Assert the editor shows both saved values. Then `page.reload()` and assert again.
- **Cancel draft.** Open a new note, enter `Discard me`, and choose `Cancel`. Assert the note list returns and has no `Discard me` link.
- **CLI entry.** Create a second note from a terminal: `notes create --title "CLI note" --body "Created from terminal" --format json > /tmp/notes-$RUN_ID/create-cli.json; echo $?`. Exit code `0`, and the JSON has the new note ID and title.
- **Proof.** Reopen `All notes` in the journey, call `snapshot('list')` and `shot('list')`. The ARIA snapshot and screenshot show `Release checklist` and `CLI note`. The video shows each step.

## Gotchas

- Pressing `n` while a textbox has focus types the character instead of opening a new editor.
- Titles are trimmed on save. Assert the rendered title, not the draft input value.
- A save status alone is insufficient proof. Reopen the note from the list.
- Remove `Release checklist` and `CLI note` during fixture cleanup, but retain their proof artifacts.
