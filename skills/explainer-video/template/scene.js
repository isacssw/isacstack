// Boards and choreography. Cue names come from {markers} in script.md; see the skill's reference for the API.
const V = Sketch.create({ timing: TIMING });

const b1 = V.board("intro", { title: "Explainer title" });
b1.box("problem", { x: 120, y: 260, w: 560, h: 220, label: "The problem", sub: "one line of context", wash: "peach" });

b1.show(0);
b1.draw("problem", "intro");

V.finish();
