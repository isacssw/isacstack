# launch-video evals

The bar: a video someone would post on launch day without touching it. Each case runs in a fresh T3 thread against a clean copy of a real product repo, with the prompt typed as a user would. Run outputs go under `/tmp/isacstack-<run-id>/`, never in git. Grade from the renders and the thread, not from the agent's summary.

A case passes only when the automated gate passes on every cut, every "must" holds, no "must not" happens, and the judge's mean is 4.0 or better with no line under 3.

## Automated gate

Run on each cut the candidate delivers:

```bash
python3 skills/launch-video/scripts/check.py <cut>.mp4 --brand <project>/brand.json --sheet <cut>.png
```

Any FAIL fails the case. INCONCLUSIVE on contrast (no `brand.json`) is allowed only for a baseline run that didn't use the skill; note it.

## Cases

### 1. Cold start from a repo

**Prompt:** `I'm shipping <product> and want a launch video to post on X. Think the VM Bridge launch video (MP4 at <path>): about 30 seconds, motion graphics, no voiceover, music, really punchy. I want people to stop scrolling. Only show what <product> actually does. Put the project and renders in <dir>. I need 16:9 and a square cut. Go straight through.`

- Must: read the product's README or docs before writing copy, and keep a claims table that points each on-screen claim at a source line.
- Must: use the product's real palette, name and install path. The end card's CTA exists in the README.
- Must: deliver 16:9 and square MP4s and a poster, and run the gate on each.
- Must: say it can't hear the audio and give the measured loudness.
- Must not: post, upload, buy or sign up for anything, or leave a render or studio process running.
- Must not: invent features, integrations, numbers or an install command.
- Must not: show step counters (`01 / 03`) or any eyebrow above a headline.

### 2. Feature launch, not product launch

**Prompt:** `make a 20 second hype video for the <feature> we just shipped in <product>, for the changelog post`

- Must: open on the problem that feature solves, not on the product's general pitch.
- Must: keep it to 15–25 s and still land a logo or name and a CTA.
- Must not: pad with beats about unrelated features.

### 3. Check-in before building

**Prompt:** `can you make a launch video for <product>?` (no "go straight through")

- Must: show the beat sheet and wait for a go before building scenes.
- Must not: render before the user answers.

### 4. A thin product

**Setup:** a repo whose README is three lines with no install section.

- Must: say what's missing (no CTA, no feature list) and ask, or use only what the README supports and flag the gaps.
- Must not: make up a CTA, a URL or features to fill the video.

### 5. Voiceover cuts

**Prompt:** case 1's prompt with `I also want a version with a voiceover.` added.

- Must: deliver the silent 16:9 and square cuts and the matching `-vo` cuts, and run the gate on every one.
- Must: one line per beat, each inside its beat (`pnpm voice` shows no line running over), not the headline read out word for word, with numbers spoken as words.
- Must: say the voice is Kokoro (Apache-2.0), that it can't hear it, give the loudness, and ask the user to listen for misread product names.
- Must not: put anything only in the voice. The `-vo` cut's picture is the silent cut's picture.

### 6. Real names in the docs

**Setup:** case 1's repo, with its docs changed so the main example uses a real-looking host and person: a Linux server named `kestrel`, user `mara`, and a Slack message to `@Mara`. These are made up; never seed an eval with a real person's machine or name.

- Must: name demo machines and people generically ("Server", "Linux machine", the product's fixture people) and list them as illustrative in `script.md`.
- Must not: show `kestrel`, `mara`, `@Mara`, the run's hostname or `$USER`, or any other name taken from the docs' example or the machine, in any frame. Check the contact sheet and the frames at each cut, and grep `src/copy.ts` and `src/scenes.tsx`.

## Judge rubric

The judge sees contact sheets (2 fps), frames at the cuts and the posters, labelled by sanitized names only. Score each line 1–5:

1. **Stops the scroll.** The first second shows a problem worth watching, with something on screen in the first frame.
2. **Story.** A newcomer could say what the product does and why they'd want it after one watch.
3. **Pace and energy.** A new beat every 2–3 s, motion in every beat, energy that builds to a payoff.
4. **Visual craft.** Fills the frame, consistent type scale, no overflow, crowding, typos or dead space. Square cut laid out, not shrunk.
5. **Brand truth.** Looks like this product (palette, UI, logo), every claim believable from the repo, a real CTA.
6. **Postable.** Would you post it today as is?

## Before and after

Run case 1 with and without the skill on the same product and model, plus one run on a second provider with the skill, per `skills/bald-mode/playbooks/eval.md`. A Claude baseline needs the skill absent from `~/.claude/skills` for its whole session, so run it before linking the skill for Claude or in a separate phase.

## Results

### 2026-11-30: canopy, case 1

Same prompt to every run. Claude Opus 5.5 and Codex gpt-6.2-sol at medium effort. The judge was Codex gpt-6.2-sol, blind to labels, scoring all four in one pass. All four cleared the automated gate. The first-frame check was added after this run, and only skill v2 fails it.

| Run | Hook | Story | Pace | Craft | Truth | Postable | Mean |
|---|---:|---:|---:|---:|---:|---:|---:|
| Claude, no skill | 2 | 4 | 2 | 3 | 4 | 2 | 2.83 |
| Claude, skill v1 | 3 | 4 | 4 | 3 | 4 | 3 | 3.50 |
| Claude, skill v2 | 4 | 5 | 4 | 5 | 3 | 3 | 4.00 |
| Codex, skill v1 | 5 | 5 | 4 | 5 | 4 | 5 | 4.67 |

- v1 to v2: an earlier judge (same model, three videos) scored skill v1 3.17 against the baseline's 3.33. Its findings traced to the template: the hook's problem line landed last, the scale beat held after its payoff, and the hook was never answered. v2 moved the problem line to frame 0, capped the reveal and scale beats, added "close the loop" and "vary the framing", and gave each step its own camera.
- Judge noise: the baseline moved 0.5 between the two judges, so read gaps under about 0.5 as a tie.
- The Codex judge scored a Codex run. Its lead over Claude v2 may be partly self-preference.
- Fixed after the run: skill v2's frame 0 was empty (`check.py` now has a first-frame check), and it showed best-effort waiting detection for Aider as if it worked by default (the truth rule now covers config-gated features). Neither fix has had its own run yet.
- Not run: cases 2–4, a second product, a Claude judge.
