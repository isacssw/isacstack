---
name: explainer-video
description: Make a narrated, hand-drawn explainer video (MP4) that walks colleagues through a spike, a complex PR, an architecture or a decision. Kokoro voice, whiteboard-style boards that draw themselves in sync with the narration, word-highlighted captions. Use when the user asks for an explainer video, a video walkthrough of a spike or PR, or a narrated visual to share with the team.
---

# Explainer video

Turn a spike, PR or design into a 1–3 minute video. Each spoken idea draws itself as it is said: hand-drawn boxes, arrows, tables, checklists and code diffs on warm paper, with a camera that zooms to what the narration is about.

Pipeline: `script.md` (narration with `{cue}` markers) → Kokoro TTS (`af_heart`) → Whisper word timings aligned back onto the script → `scene.js` (boards + choreography using the bundled `Sketch` library) → HyperFrames renders the MP4.

Paths below are relative to this skill's directory, wherever the client loaded it from. `SKILL_DIR` is that directory.

## 1. Understand what the video must explain

Gather the real source first: the spike doc or notes, the PR (`gh pr view`, `gh pr diff`), the conversation. Then decide:

- **Audience and takeaway**: one sentence the viewer should remember.
- **Boards**: 2–5 boards, one idea each. Typical spike: context/problem → options or architecture → recommendation → size/estimate → decisions/next steps. Typical PR: what changed and why → before/after flow → the key code diff → risks/how it was tested.
- Keep facts, proposals and unknowns distinct. Never invent names, numbers, owners or benefits. Mark proposals as proposed.

## 2. Write the narration (`script.md`)

- One paragraph per board; paragraphs get a short pause. Lines starting with `#` are ignored (use them as board headings).
- Put `{cueName}` immediately before the word that should trigger a visual: `participants respond through {apis}approved AWS APIs`. Cue names are unique identifiers.
- Spoken style: short sentences, under ~20 words; 130–150 words per minute; target 60–180 seconds.
- Write for the ear: numbers as words ("ten to sixteen engineer weeks"), no symbols, no markdown, no URLs, no code. Acronyms Kokoro reads well: AWS, API, IAM, SIEM, EC2, S3, PR. Spell unusual ones as spoken.

Show the script and board plan to the user and get a go-ahead before building, unless they asked you to go straight through. Script changes are cheap now and expensive after the animation exists.

## 3. Scaffold and build

```bash
python3 "$SKILL_DIR/scripts/new_project.py" ~/explainer-videos/<slug> --title "<Video title>"
# write script.md and scene.js in that folder, then:
python3 "$SKILL_DIR/scripts/build.py" <project>
```

`build.py` regenerates voice and timings only when the narration or voice settings change (first run downloads the Kokoro model to `~/.cache/explainer-video/kokoro`; needs `uv`, `ffmpeg`, `node`). It prints each cue's time and the alignment rate; below 85% means a word was misheard or misspelled and cue times may drift. Voice settings live in `video.json` (`voice`, `speed`, `paragraphPause`). Other good voices: `am_michael`, `bf_emma`, `bm_george`.

The first build and render need network access (npm packages, the Kokoro and Whisper models, a headless Chrome, CDN fonts). In a sandbox without network, ask to run `build.py` and `hf.sh` with network access rather than working around the failures.

## 4. Draw the boards (`scene.js`)

Read `references/api.md` before writing `scene.js` and copy patterns from `examples/how-this-video-was-made/`. Rules:

- Lay everything out in 1920×1080 board space, content between y=40 and y=860 (captions own the bottom). Title at the top-left is automatic with `board(id, { title })`.
- Every visual appears on a cue: `b.draw("apis", "apis")`. Offset with `V.cue("apis", -0.3)` so a shape starts drawing just before its word.
- Use `focus()` to move the camera to the part being discussed, `reset()` to pull back, `scribble()` to circle the key point, `pulse()` to show traffic on an arrow, `V.stamp()` for the final takeaway.
- Colour meaning: red for attacks, failures and risk; green for success and resolved; orange for warnings; washes (blue, lavender, mint, yellow, peach) only to group things.
- Text at least 28px. Keep labels short; long explanation belongs in the narration.

## 5. Check, look, fix

```bash
"$SKILL_DIR/scripts/hf.sh" <project> check
"$SKILL_DIR/scripts/hf.sh" <project> snapshot --at 4,12,20,30
```

`check` must report 0 errors. Open the contact sheet it saves under `.hyperframes/artifacts/snapshots/` and look at it: overlapping text, text overflowing boxes, elements off-camera after a `focus()`, empty boards, a visual appearing long before or after its word. Fix and repeat; two or three rounds is normal. `line_unread` warnings for text visible under ~1.5 s are acceptable at a board switch.

## 6. Render and deliver

```bash
"$SKILL_DIR/scripts/hf.sh" <project> render -o renders/<slug>.mp4 --fps 30 --quiet
```

Extract 2–4 frames from the MP4 with ffmpeg and look at them before handing over. Deliver the MP4 and `renders/captions.srt` paths, the duration, and a one-line summary of the boards. Offer a short Slack-ready blurb if they are sharing it.

## Guardrails

- Everything runs locally. `hf.sh` turns HyperFrames telemetry off and blocks `publish`, `share`, `cloud`, `lambda` and `cloudrun`, because spike and PR content is internal. Do not call `npx hyperframes` directly.
- Do not install HyperFrames skills or plugins; this skill carries what it needs.
- Default project location is `~/explainer-videos/<slug>/` (or wherever the user keeps generated media), never the repository.
