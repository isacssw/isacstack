---
name: ketchup-video
description: "Catch Isac up like ketchup, as a short narrated hand-drawn video made with the explainer-video style, with the calls waiting on him as text under it. Use for 'ketchup-video', 'catch me up with a video', or a video morning report after an overnight run."
disable-model-invocation: true
---

# Ketchup video

Follow [ketchup](../ketchup/SKILL.md), but show what happened in a short narrated video built with [explainer-video](../explainer-video/SKILL.md) instead of ketchup's summary and visuals. The window starts at the last message Isac wrote before asking for the video, not before any earlier ketchup. Writing and rendering the video, outside the repo, is the one exception to ketchup's read-only rule.

The reply is ketchup's opening sentence, the video, one line naming any work left that you can do yourself, and the action items in text. Action items never go only in the video: Isac decides from the text. When the video shows a call's options, call each option by the name the video gives it. If the render fails, say so in one line and give only the calls.

## Plan the boards

Gather what changed exactly as ketchup does. Use the screenshots, recordings and data the work produced (from `/tmp/<repo>-<run-id>/` or the PR), not the chat's prose about them.

Before you draw, write the one sentence Isac should leave with, and one line per board. Drop each board that does not change what he knows. Two to five boards, fewer is better. Neither note goes in the reply. Skip explainer-video's step of showing the script for a go-ahead: a catch-up goes straight through.

Each board makes one point. Build the boards on one picture and change it from board to board, rather than cutting to an unrelated one. A colour or shape means the same thing on every board, using explainer-video's colour meanings: red for failures and risk, green for done, orange for waiting or warnings. Show the work in pictures: how a system works, a PR stack with each PR's state, a before and after of a fix with the real screenshots (`b.image`), or options side by side. Point at what changed with `focus()`, `scribble()` and `pulse()`. A board is never a bullet list, a status list, a table, or boxes with nothing connecting them.

Show what came of each thing Isac asked for, and whether it is done, still running, failed or not checked. Never show something done that still waits on him, and never show INCONCLUSIVE as a pass. Show any bug found and fixed on the way. If a visible change has no screenshot, say so on its board and name what changed on screen. Draw only from facts you have. Never invent a number, and never draw a screen you did not capture.

## Narration

One short paragraph per board, spoken the way you would tell Isac, from only what that board shows. Say what the picture means rather than read its labels. Plain words, no hashes, paths, commands or principle names. Aim for 30 to 90 seconds in all. Labels on the boards stay short and sit on the thing they name.

## Build and check

Follow explainer-video's steps 3 to 6 with the project at `~/explainer-videos/ketchup-<repo>-<yyyy-mm-dd-hhmm>/`, never inside a repo. Copy the screenshots it shows into the project's `assets/`.

Before you embed the video, look at one frame from each board at phone size. Check every label and caption is readable, covers nothing, and stays on screen long enough to read. Fix and render again until it passes.

Embed the MP4 inline in the reply. If the client cannot show video, give its path and say so in one line.
