const V = Sketch.create({ timing: TIMING });

// Board 1: hook
const hook = V.board("hook", { title: "One prompt in, one video out" });
hook.box("prompt", { x: 120, y: 260, w: 660, h: 180, wash: "yellow", icon: "laptop", label: "Your prompt", sub: "“Explain this PR as a video”" });
hook.arrow("in", [[784, 350], [896, 350]]);
hook.box("agent", { x: 900, y: 260, w: 340, h: 180, wash: "lavender", align: "center", label: "AI agent", sub: "with the skill" });
hook.arrow("out", [[1244, 350], [1356, 350]], { color: "green" });
hook.box("mp4", { x: 1360, y: 260, w: 440, h: 180, wash: "mint", icon: "doc", label: "Narrated MP4", sub: "this video" });
hook.list("none", {
  x: 160, y: 560, gap: 80, size: 40,
  items: [
    { text: "No editor", mark: "cross", color: "red" },
    { text: "No microphone", mark: "cross", color: "red" },
    { text: "No design tool", mark: "cross", color: "red" },
  ],
});

hook.show(0);
hook.draw("agent", V.cue("made", -0.2));
hook.draw("prompt", V.cue("one", -0.3));
hook.draw("in", V.cue("one", 0.5), { dur: 0.4 });
hook.drawItem("none", 0, V.cue("none", -0.1));
hook.drawItem("none", 1, V.cue("none", 0.9));
hook.drawItem("none", 2, V.cue("none", 1.9));
hook.draw("out", V.cue("how", -0.5), { dur: 0.4 });
hook.draw("mp4", V.cue("how", -0.2));
hook.scribble("agent", V.cue("how", 0.4), V.cue("read", -1), { color: "green", pad: [40, 30] });

// Board 2: pipeline
const pipe = V.board("pipe", { title: "The pipeline" });
pipe.box("read", { x: 70, y: 250, w: 400, h: 200, wash: "blue", label: "1. Read source", sub: "PR, spike, design doc" });
pipe.box("script", { x: 520, y: 250, w: 400, h: 200, wash: "yellow", label: "2. Write script", sub: "cue on each key word" });
pipe.box("voice", { x: 970, y: 250, w: 400, h: 200, wash: "peach", label: "3. Local voice", sub: "Kokoro text to speech" });
pipe.box("whisper", { x: 1420, y: 250, w: 400, h: 200, wash: "lavender", label: "4. Word timings", sub: "Whisper finds each word" });
pipe.box("sync", { x: 1420, y: 590, w: 400, h: 200, wash: "mint", label: "5. Sync", sub: "drawing lands on its word" });
pipe.box("scene", { x: 970, y: 590, w: 400, h: 200, wash: "blue", label: "6. Boards in code", sub: "hand-drawn, animated" });
pipe.box("render", { x: 520, y: 590, w: 400, h: 200, wash: "mint", label: "7. Render", sub: "the MP4 you are watching" });
pipe.arrow("a1", [[474, 350], [516, 350]]);
pipe.arrow("a2", [[924, 350], [966, 350]]);
pipe.arrow("a3", [[1374, 350], [1416, 350]]);
pipe.arrow("a4", [[1620, 454], [1620, 586]]);
pipe.arrow("a5", [[1416, 690], [1374, 690]]);
pipe.arrow("a6", [[966, 690], [924, 690]], { color: "green" });

pipe.show(V.cue("read", -0.9));
pipe.focus(["read", "script"], V.cue("read", -0.9), { max: 1.4 });
pipe.draw("read", V.cue("read", -0.2));
pipe.draw("a1", V.cue("script", -0.6), { dur: 0.4 });
pipe.draw("script", V.cue("script", -0.2));
pipe.focus(["voice", "whisper"], V.cue("voice", -0.8), { max: 1.4 });
pipe.draw("a2", V.cue("voice", -0.6), { dur: 0.4 });
pipe.draw("voice", V.cue("voice", -0.2));
pipe.draw("a3", V.cue("whisper", -0.5), { dur: 0.4 });
pipe.draw("whisper", V.cue("whisper", -0.1));
pipe.focus(["whisper", "sync"], V.cue("sync", -0.8), { max: 1.4 });
pipe.draw("a4", V.cue("sync", -0.6), { dur: 0.4 });
pipe.draw("sync", V.cue("sync", -0.2));
pipe.scribble("sync", V.cue("sync", 0.8), V.cue("scene", -0.6), { color: "green", pad: [36, 28] });
pipe.reset(V.cue("scene", -0.7));
pipe.draw("a5", V.cue("scene", -0.5), { dur: 0.4 });
pipe.draw("scene", V.cue("scene", -0.1));
pipe.draw("a6", V.cue("render", -0.5), { dur: 0.4 });
pipe.draw("render", V.cue("render", -0.1));
pipe.pulse("a6", V.cue("render", 0.6), V.cue("pr", -1.6), { color: "green" });

// Board 3: why
const why = V.board("why", { title: "Why bother?" });
why.box("pr", { x: 160, y: 260, w: 700, h: 200, wash: "peach", icon: "doc", label: "Long PR or spike doc", sub: "hard to read, easy to skip" });
why.arrow("toVid", [[864, 360], [1056, 360]], { color: "green" });
why.box("two", { x: 1060, y: 260, w: 700, h: 200, wash: "mint", icon: "people", label: "Two-minute video", sub: "whole team on the same page" });
why.box("local", { x: 160, y: 560, w: 1600, h: 180, wash: "lavender", dash: true, icon: "lock", label: "Runs locally", sub: "internal work never leaves your machine" });

why.show(V.cue("pr", -1.5));
why.draw("pr", V.cue("pr", -0.2));
why.draw("toVid", V.cue("two", -0.6), { dur: 0.4 });
why.draw("two", V.cue("two", -0.2));
why.draw("local", V.cue("local", -0.1));

// Board 4: get it
const get = V.board("get", { title: "Get the skill" });
get.box("open", { x: 460, y: 260, w: 1000, h: 200, wash: "yellow", align: "center", label: "explainer-video", sub: "open source agent skill", size: 48 });
get.chip("claude", { x: 540, y: 530, w: 380, h: 90, label: "Claude Code", wash: "lavender" });
get.chip("codex", { x: 1000, y: 530, w: 380, h: 90, label: "Codex", wash: "blue" });

get.show(V.cue("open", -0.9));
get.draw("open", V.cue("open", -0.2));
get.drawAll(["claude", "codex"], V.cue("agents", -0.1), 0.4);

V.stamp("Link in the comments", "stamp", { sub: "Make your own explainer from one prompt", color: "green" });

V.finish();
