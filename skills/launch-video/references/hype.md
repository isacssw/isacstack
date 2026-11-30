# What makes a launch video hit

The model is the 25–30 s dev-tool launch: motion graphics only, no voiceover, near-black canvas, one bold line per beat, a beat every 2–3 s, a music drop when the logo lands. The viewer is scrolling. They decide in half a second, and they watch with the sound off as often as on.

## The rules

**Hook (0–2.5 s)**
- Frame 0 is the feed thumbnail: the headline and the problem picture are already on it.
- The problem lands as words by 0.5 s: the question or pain line is the first thing on screen, not the last line of a build-up. "Ten tabs. Three terminals. Zero shipped." loses the viewer before "Zero shipped." arrives; open on "Why is nothing shipping?" instead.
- The enemy piles up as a picture under the words from frame 0: windows stacking, a bar hitting 100%, a prompt nobody answered.
- Tension colour (the brand's warning colour, or amber) here only. The glow turns to the brand accent at the reveal.

**Reveal (2 s at most)**
- The logo lands on the drop with a hit sound, a short flash and a spring overshoot. The promise sits under it, 8 words or fewer.
- This is the loudest moment so far. The kick starts here, not before.

**Steps (2.5–3 s each)**
- A headline of 6 words or fewer with one accent word, and a subhead of 8 words or fewer. Nothing above the headline.
- Each step has one thing that happens on its own: text types, a card lands, a wire lights up, a status turns green. No cursor. No static slide.
- Every on-screen action has a sound: key taps under typing, a pop when a card lands, a click on a choice.

**Scale (3 s at most)**
- Something gets bigger than one: a grid lighting in a wave, a graph fanning out, a counter running up. The camera pulls out to show it.
- It keeps moving after the reveal: counts change, rows pulse, the camera drifts. Once everything has landed, cut.

**Close the loop**
- The video answers its own hook on screen. If the hook shows a red deploy, the steps end with it going green; if it shows a question nobody answered, show it answered and the work moving again. Answering the hook is the payoff. A scale beat alone is not.

**App window (optional, 3–4 s)**
- The real product, idealized: its true layout and tokens, tabs switching on their own.

**End card (3–3.5 s)**
- Logo, the promise again, one CTA (the real install command or download), the URL, a small footer (licence, platform). Drums stop and a final hit and chime land. Hold long enough to read the URL.

## Voiceover (optional cuts)

- One short spoken line per beat: about 2–3 s, under 10 words. It starts just after the cut and ends inside the beat.
- Say the beat's idea in spoken words. Don't read the headline out word for word.
- Write numbers and symbols as words: "forty", "and", not "40", "&".
- The logo beat can be just "Meet <Product>." The end line says the promise.
- The video still works muted. Nothing is said only in the voice.

## Craft

- **Fill the frame.** The hero visual spans at least half the width in 16:9. Headlines 84–100 px, body text at least 24 px. Tiny cards in a sea of black read as unfinished.
- **Lay out each cut.** The square and vertical cuts stack and resize; they are not the 16:9 frame shrunk. In square, drop long IDs and secondary columns rather than shrink text under 24 px.
- **Vary the framing.** No more than two beats in a row with the same composition (the same terminal window at the same size). Change the scale, crop into a detail or pull out.
- **Every cut on the grid.** Beat lengths are whole musical beats in `timing.ts`. A whoosh leads into each cut.
- **Motion.** Expo-out easing, springs with a little overshoot for slams, a slow push-in or pull-out on each beat. Crossfades of 6–8 frames, not long mushy dissolves.
- **Colour means something.** One accent. Grey for secondary text. Text tokens at 4.5:1 or better on every surface.
- **Truth.** Real feature names, real UI, real icons. Invented numbers are labelled illustrative in `script.md`. Show each feature as it behaves by default: if it needs config, or only works for some integrations, leave those cases out of the shot.
- **No real people or machines.** Demo UI uses generic or clearly illustrative names: "Server" with "Linux machine" as its detail, demo people from the product's own fixtures. Never the user's machine names, hostnames, usernames or personal names, even when the product's docs use one as an example. List the demo names as illustrative in `script.md`.

## Anti-patterns

- A feature list read out one beat at a time with no problem and no payoff.
- Paragraphs on screen. If a line needs reading twice, cut it.
- Filler copy: "revolutionize", "supercharge", "seamless", "unleash", "next-level", "game-changer", "all-in-one".
- A generic purple-gradient "AI" look instead of the product's own palette.
- Static frames longer than about 1.5 s before the end card.
- Silence anywhere before the final fade.
- A CTA that doesn't exist (an install command the product doesn't have).
- Step counters such as `01 / 03`, or eyebrows above headlines.
- The user's real machine names, hostnames, usernames or personal names on screen (a server named after the user's laptop because the docs used it, a Slack card that @-mentions the user).

## Scorecard

Score each line 1–5 from the contact sheet and a frame-by-frame pass. Fix anything under 4.

| Line | 5 looks like |
|---|---|
| Hook | The problem is on screen as words by 0.5 s and you want the answer |
| Clarity | Someone new to the product can say what it does after one watch |
| Pace | A new beat every 2–3 s, each one moving; never waiting |
| Show, don't tell | Every claim is something happening on screen |
| Escalation | Energy builds to the scale moment, and the hook is answered on screen |
| Polish | No overflow, jumps, typos, edge crowding or off-grid cuts |
| Brand truth | Looks like this product, not a template; every claim sourced |
| End card | Logo, promise, one real CTA, readable URL |
