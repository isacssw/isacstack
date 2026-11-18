# Sketch API (`lib/sketch.js`)

`scene.js` always starts with `const V = Sketch.create({ timing: TIMING });` and ends with `V.finish();`.
Targets for `focus` and `scribble` can also be one row or line: `"diff:2"` (third code line), `"sizes:0"` (first table body row), `"checks:1"`.
Times (`at`, `until`) accept a cue name (`"apis"`), seconds (`12.5`) or an offset cue (`V.cue("apis", -0.3)`). An unknown cue throws, so `check` catches typos.

## Video

| Call | Does |
|---|---|
| `V.board(id, { title?, kicker? })` | New board (a full-screen whiteboard with its own camera). `title` is drawn top-left at 72px, `kicker` is a muted line under it. |
| `V.cue(name, offset = 0)` | Seconds for a cue. |
| `V.stamp(text, at, { sub?, color = "red", until? })` | Dims the screen and slams a hand-drawn stamp in the middle. Use once, for the final takeaway. |
| `V.finish()` | Adds word-highlighted captions and registers the timeline. Call last. |

## Elements (all coordinates in 1920×1080 board space)

| Call | Notes |
|---|---|
| `b.box(key, { x, y, w, h, label?, sub?, wash?, dash?, icon?, align?, size?, stroke? })` | Rounded hand-drawn box, watercolor wash, title + subtitle (top-left; `align: "center"` to centre). `icon` draws on the left and pushes text right. `dash: true` for boundaries such as an AWS organisation or a VPC. |
| `b.chip(key, { x, y, w, h, label, wash? })` | Small centred pill (service names, tags). |
| `b.text(key, { x, y, text, size = 28, color?, bold?, w?, align?, mono? })` | Free text. Sizes of 40 or more use the hand-lettered font. |
| `b.arrow(key, [[x, y], ...], { color?, label?, labelAt?, dash?, both?, head? })` | Polyline arrow, head on the last point. Use right-angle elbows. |
| `b.icon(key, { type, x, y, size = 64, color? })` | `person`, `people`, `lock`, `server`, `laptop`, `doc`, `db`, `check`, `cross`, `warning`, `clock`, `cloud`, `dot`. |
| `b.table(key, { x, y, cols: [w...], rowH = 72, rows: [[...]], header = true, size = 28, align?: ["left", "center"], rowWash?: [...] })` | First row is the header. Body rows are items `0..n-1` for `drawItem`. |
| `b.list(key, { x, y, items: [{ text, mark: "check"\|"cross"\|"warning"\|"dot", color? }], gap = 70, size = 34, w? })` | Bullet list; items are revealed one by one. |
| `b.code(key, { x, y, w, title?, lines: ["  context", "- removed", "+ added"], lineH = 44 })` | Code or diff block. Lines starting `+` or `-` get green or red backgrounds. Each line is an item for `drawItem`. Keep it to 12 lines or fewer, 28px mono, about 60 characters per line at w=1200. |
| `b.image(key, { x, y, w, h, src, fit? })` | Screenshot in a sketchy frame (`src` relative to the project, e.g. `assets/shot.png`). |

Washes: `blue`, `lavender`, `mint`, `yellow`, `peach`, `pink`, `white`, `none`, or any CSS colour. Ink colours: `navy` (default), `red`, `green`, `blue`, `orange`, `muted`, `grey`.

## Choreography

| Call | Does |
|---|---|
| `b.show(at)` | Fades this board in (and the previous one out). The first board uses `b.show(0)`. Also draws the title. |
| `b.draw(key, at, { dur = 0.8, items? })` | Draws the outline stroke by stroke, fades the wash in, writes the text. Lists also reveal their items. Tables and code reveal rows only with `items: true` or `drawItem`. |
| `b.drawItem(key, index, at)` | Reveals one table row, list item or code line. Put each on its own cue. |
| `b.drawAll([keys], at, gap = 0.25)` | Draws several elements in quick succession. |
| `b.focus(target, at, { max = 1.5, dur = 1.1 })` | Camera zoom and pan so `target` (a key, an array of keys or `{x,y,w,h}`) fills the frame. Include neighbours for context; a `max` around 1.3–1.5 keeps it readable. |
| `b.reset(at)` | Camera back to the full board. |
| `b.scribble(target, at, until?, { color = "red", pad = [60, 46], shape: "ellipse"\|"underline" })` | Hand-drawn circle or underline that draws itself, then fades at `until`. |
| `b.pulse(arrowKey, at, until, { color = "red", speed = 500, gap = 0.25 })` | A dot travelling the arrow repeatedly: traffic, requests, attacks, logs. |

## Patterns

- **Build up a diagram**: `draw` the container on its cue, then each child on its own cue, then arrows just before the target is named.
- **Walk the camera**: focus on the area being discussed (`focus(["range", "blue"], ...)`), widen as the story connects parts, then `reset` before a summary.
- **Before/after (PRs)**: two boards (`before`, `after`) with the same layout, or one board with two columns and a red scribble on the broken step.
- **Diff walkthrough**: `code` block, then `drawItem` each line on the cue where the narration explains it, and a green scribble on the key `+` line.
- **Decision or estimate**: `table` with one row per option or stage, revealed on its cue, with an orange scribble on the recommended row.
- **Close**: a `list` of decisions or next steps, or a single `V.stamp()` takeaway.
