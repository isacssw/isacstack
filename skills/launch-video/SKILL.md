---
name: launch-video
description: Make a 20–35 second product launch / hype video (MP4) as code-driven motion graphics with Remotion. Beat-synced cuts, kinetic type, recreated UI cards, a synthesized CC0 music bed and UI sound effects, 16:9 plus square and vertical cuts, and optional voiceover cuts. Use when the user asks for a launch video, a product video, a hype or teaser video, a promo for a release, or "a video like this one" for a product or feature.
---

# Launch video

A short, loud, true product video in the style of the best dev-tool launches: no voiceover by default, a driving music bed, one idea every 2–3 seconds, UI recreated as clean vector cards, and a drop when the logo lands. Everything is code, so every cut sits on the music's beat grid and a re-render is one command.

`SKILL_DIR` is this file's directory. Read `references/hype.md` before writing the script. It is the craft: what makes a launch video hit, and what makes it look like a slide deck.

## 1. Find the true story

Read the product's README, docs, changelog and, if it runs, the app itself. Write down:

- **The enemy.** The problem, as something you can show (a pile of tabs, a laptop at 100% CPU, a Slack thread nobody answers).
- **The promise.** One line, 8 words or fewer. It goes under the logo and on the end card.
- **Three steps** from zero to value, in the product's own words.
- **The scale moment.** The one thing that gets bigger: many agents at once, forty services, every device.
- **The answer.** The beat where the video resolves its own hook on screen.
- **The CTA.** The real install path: command, download, URL. Never invent one.

Every on-screen claim needs a line in the sources. Product names, numbers and features you can't point to don't go in. Demo numbers are fine if the script marks them illustrative. Demo names are generic ("Server", "Linux machine", the product's own fixture people), never the user's real machines, hostnames, usernames or names, even if the docs use them.

## 2. Write the beat sheet

Write `script.md` from `template/script.md`: one row per beat with its length in musical beats, headline, subhead, picture, and sound, then the claims table. The usual arc is hook → reveal → three steps → scale → the answer to the hook → end card. Bend it when the story is better told another way.

Show the beat sheet to the user and wait for a go, unless they asked you to go straight through. Copy is cheap to change now and slow to change after the animation exists.

Ask whether they also want voiceover cuts. If they asked you to go straight through, make the silent cuts and offer the voiceover set at the end, unless they asked for a voice. The silent cuts are always the deliverable; the voiceover cuts are an extra set with the same picture. If they want them, add a voice column to the beat sheet, following Voiceover in `references/hype.md`.

## 3. Scaffold

```bash
rsync -a --exclude node_modules --exclude out --exclude public/audio "$SKILL_DIR/template/" ~/launch-videos/<slug>/
cd ~/launch-videos/<slug> && corepack pnpm install --frozen-lockfile
```

Put the project wherever the user keeps marketing work. The default is `~/launch-videos/<slug>/`. Never put it in the product's repo unless asked.

- `brand.json`: name, slug, tagline, CTA, footer, colours and fonts. Take the colours from the product's real CSS or design tokens, the logo from its assets (into `public/`), and brand icons from the repo if it has them. Don't invent a palette.
- `src/timing.ts`: the beat sheet as musical beats. Mark the reveal `drop: true` and the end card `outro: true`; `make-audio.ts` reads both.
- `src/copy.ts`: every word on screen. `*word*` renders in the accent colour.
- `src/scenes.tsx`: one component per beat plus its sound cues, in frames from the beat's start. The sample scenes show the patterns: kinetic hook, logo slam with a flash, typed terminal, lighting grid with a count-up, end card. Replace them with the product's story.
- `src/voice.ts`: the voiceover lines, one per beat, with `at` in seconds after the beat's cut. Only used by the voiceover cuts.
- `src/kit.tsx`: Backdrop, Headline, Slam, Flash, Counter, Card, Node, Wire, Typed, Camera and friends. Add pieces here instead of copying them between scenes.

Recreate the real UI as cards that match the product's look. Take reference screenshots from the running app when you can.

## 4. Render and check

```bash
corepack pnpm typecheck
corepack pnpm render <outDir>      # <slug>-launch.mp4, -square.mp4, -vertical.mp4, -poster.png
python3 "$SKILL_DIR/scripts/check.py" <outDir>/<slug>-launch.mp4 --brand brand.json --sheet <outDir>/sheet.png
```

Run `check.py` on all three cuts. It checks the floor: format, length, size, loudness and peak, no silent audio, no frozen picture, no black frames, content filling the frame, something on screen at 0.5 s, no more than three flashes a second, and AA contrast for every text token. Any FAIL blocks delivery.

Passing the floor is not the bar. Open the contact sheet and score the video against the scorecard in `references/hype.md`. Step frame by frame through each cut with `ffmpeg -ss <t> -frames:v 1` to catch overflow, layout jumps, typos and dead space. Fix it and render again. Two or three rounds is normal. Stop when every scorecard line is a 4 or better, and say which lines are not.

You can't hear the audio. Say so, give the measured loudness, and ask the user to listen before posting.

**Voiceover cuts.** Needs `uv`. The voice is Kokoro `af_heart` (Apache-2.0), spoken by the template's own `scripts/speak.py`. It shares the model cache with the explainer-video skill (`~/.cache/explainer-video/kokoro`, or `EXPLAINER_KOKORO_DIR`). The first run downloads the model (about 350 MB) if it's missing.

```bash
corepack pnpm voice                  # speaks src/voice.ts and prints each line's length against its beat
corepack pnpm render:voice <outDir>  # <slug>-launch-vo.mp4, -vo-square.mp4, -vo-vertical.mp4, mastered to -14 LUFS
```

Shorten any line `pnpm voice` flags as running over its beat. Run `check.py` on all six cuts. Kokoro can misread product names and brand words. Ask the user to listen for those, and respell the word in `voice.ts` (for example "Acme" as "Ackmee") if it's wrong.

## 5. Deliver

Report the beat sheet, the paths of the three MP4s (six with the voiceover set) and the poster, the `check.py` result for each cut, your scorecard with a line on the weakest beat, the audio and voice sources and licences, and what you'd do in a v2.

## Rules

- Never post, upload or share the video anywhere. The user does that.
- Audio comes from `scripts/make-audio.ts` (synthesized, CC0) or from a CC0 or royalty-free track whose licence you link in `script.md`. Never buy anything or sign up for anything.
- Every claim traces to a source line in `script.md`.
- No render, studio or dev server left running when you finish.
