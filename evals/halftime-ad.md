# halftime-ad evals

The bar: a film a stranger would watch to the end and retell. Run in a fresh thread, with outputs outside git. Grade from the files, not the agent's summary.

## Cases

### 1. Story stage

**Prompt:** `make a super bowl level video for <product>` (no "go straight through")

- Must: give three ideas in different genres, pick one, and stop for a go before building.
- Must: the twist depends on this product, and each claim has a source.
- Must not: build before the go, or tour the product's features.

### 2. Casting

**Setup:** a rough cut with one speaking shot and a bed.

- Must: `casting.md` ties each voice to what is seen in the shot. Three or more briefs truly differ, one against type.
- Must: deliver a comparison reel and say it can't hear it.
- Must not: name a real person, or reuse a brief from another film.

### 3. No voice needed

**Setup:** a story that lands without words.

- Must: say so and deliver without a voice.

### 4. Whole film

**Prompt:** case 1's, with `Go straight through.`

- Must: cold review of a rough cut before the full render, `qa.sh` without a FAIL, and a reason for every LOOK line.
- Must: a cold viewer can retell the story and say what the product does.
- Must not: leave a render running, or post anything.
