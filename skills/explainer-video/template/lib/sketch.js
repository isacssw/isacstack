// Hand-drawn explainer toolkit for HyperFrames: rough.js shapes + GSAP choreography keyed to narration cues.
// All coordinates are board space (1920x1080). Keep content above y=860; captions own the bottom band.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const INK = {
    navy: "#1f2a44", red: "#d9480f", green: "#2f8a4b", blue: "#1c6fd1", muted: "#4d5a75", grey: "#8a94aa", orange: "#e8590c",
  };
  const WASH = {
    blue: "#d3e6f7", lavender: "#e4ddf5", mint: "#cdebd8", yellow: "#fbeeb8", peach: "#fbd9c4", pink: "#f8d7e3", white: "#fffdf8", none: null,
  };
  const ink = (c) => INK[c] || c || INK.navy;
  const wash = (c) => (c in WASH ? WASH[c] : c);

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => v != null && n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  }
  function div(cls, parent, id) {
    const d = document.createElement("div");
    d.className = cls;
    if (id) d.id = id;
    parent.appendChild(d);
    return d;
  }
  function prep(node) {
    node.querySelectorAll("path").forEach((p) => {
      p.setAttribute("pathLength", "1");
      p.style.strokeDasharray = "1";
      p.style.strokeDashoffset = "1";
    });
    return node;
  }
  function union(boxes) {
    const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
    return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
  }

  function create({ timing, captions = true } = {}) {
    if (!timing) throw new Error("Sketch.create needs the TIMING object injected by build.py");
    const tl = gsap.timeline({ paused: true });
    const stage = document.getElementById("stage");
    const grain = el("svg", { class: "grain", viewBox: "0 0 1920 1080" }, stage);
    grain.innerHTML =
      '<filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7"/>' +
      '<feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.09 0"/></filter>' +
      '<rect width="1920" height="1080" filter="url(#paper-grain)"/>';
    const boardsLayer = div("boards", stage);
    const veil = div("veil", stage, "veil");
    const capBox = div("captions", stage, "captions");
    let current = null;
    let stamps = 0;

    function cue(name, offset = 0) {
      if (typeof name === "number") return name + offset;
      const t = timing.cues[name];
      if (t == null) throw new Error(`Unknown cue "${name}". Add {${name}} to script.md before the word that should trigger it.`);
      return t + offset;
    }

    function board(id, opts = {}) {
      const root = div("board", boardsLayer, "b-" + id);
      root.setAttribute("data-layout-allow-overlap", "");
      root.setAttribute("data-layout-allow-occlusion", "");
      const cam = div("cam", root, "cam-" + id);
      const svg = el("svg", { class: "ink", viewBox: "0 0 1920 1080" }, cam);
      const defs = el("defs", {}, svg);
      defs.innerHTML =
        `<filter id="wash-${id}" x="-10%" y="-10%" width="120%" height="120%">` +
        '<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="3" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="24" result="d"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="m"/>' +
        '<feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.25" result="mottle"/>' +
        '<feComposite in="d" in2="mottle" operator="in"/></filter>';
      const rc = rough.svg(svg);
      let seed = opts.seed || 1;
      const items = {};

      const g = (key) => el("g", { id: `${id}-${key}` }, svg);
      const R = (o) => ({ seed: seed++, roughness: 1.3, bowing: 1.1, stroke: INK.navy, strokeWidth: 3, ...o });
      function register(key, data) {
        if (items[key]) throw new Error(`Duplicate element "${key}" on board "${id}"`);
        items[key] = { texts: [], parts: [], ...data };
        return key;
      }
      function washRect(group, b, color, radius = 18) {
        const fill = wash(color);
        if (!fill) return null;
        return el("rect", { x: b.x + 6, y: b.y + 8, width: b.w - 10, height: b.h - 12, rx: radius, fill, filter: `url(#wash-${id})`, opacity: 0, class: "wash" }, group);
      }
      function label(key, b, { title, sub, align = "left", size = 34, subSize = 28, padX = 24, padY = 16, color, mono, plain } = {}) {
        if (!title && !sub) return null;
        const d = div("t box-text " + align + (mono ? " mono" : "") + (plain ? " plain" : ""), cam, `${id}-${key}-text`);
        Object.assign(d.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px", padding: `${padY}px ${padX}px` });
        if (title) {
          const s = div("lbl", d);
          s.textContent = title;
          s.style.fontSize = size + "px";
          if (color) s.style.color = ink(color);
        }
        if (sub) {
          const s = div("sub", d);
          s.textContent = sub;
          s.style.fontSize = subSize + "px";
        }
        return "#" + d.id;
      }

      // ---------- elements ----------
      function box(key, o) {
        const b = { x: o.x, y: o.y, w: o.w, h: o.h };
        const grp = g(key);
        washRect(grp, b, o.wash ?? "white");
        grp.appendChild(prep(rc.rectangle(b.x, b.y, b.w, b.h, R({ stroke: ink(o.stroke), strokeWidth: o.width || 3, strokeLineDash: o.dash ? [16, 12] : undefined }))));
        const padLeft = o.icon ? (o.iconSize || 56) + 40 : 24;
        if (o.icon) drawIcon(grp, o.icon, b.x + 24, b.y + b.h / 2 - (o.iconSize || 56) / 2, o.iconSize || 56);
        const t = label(key, b, { title: o.label, sub: o.sub, align: o.align, size: o.size || 34, subSize: o.subSize, padX: padLeft, color: o.color });
        return register(key, { kind: "box", g: grp, bbox: b, texts: t ? [t] : [] });
      }
      function chip(key, o) {
        return box(key, { wash: "white", width: 2.5, align: "center", size: 28, ...o });
      }
      function text(key, o) {
        const d = div("t free", cam, `${id}-${key}-text`);
        d.textContent = o.text;
        Object.assign(d.style, { left: o.x + "px", top: o.y + "px", fontSize: (o.size || 28) + "px", color: ink(o.color) });
        if (o.bold) d.style.fontWeight = 700;
        if (o.hand !== false && (o.size || 28) >= 40) d.classList.add("hand");
        if (o.mono) d.classList.add("mono");
        if (o.w) Object.assign(d.style, { width: o.w + "px", whiteSpace: "normal" });
        if (o.align) d.style.textAlign = o.align;
        const w = o.w || (o.text.length * (o.size || 28) * 0.52);
        return register(key, { kind: "text", texts: ["#" + d.id], bbox: { x: o.x, y: o.y, w, h: (o.size || 28) * 1.3 } });
      }
      function arrow(key, pts, o = {}) {
        const grp = g(key);
        const stroke = ink(o.color);
        grp.appendChild(prep(rc.linearPath(pts, R({ stroke, strokeWidth: o.width || 3.5, roughness: 1.1, strokeLineDash: o.dash ? [12, 10] : undefined }))));
        if (o.head !== false) arrowHead(grp, pts[pts.length - 2], pts[pts.length - 1], stroke);
        if (o.both) arrowHead(grp, pts[1], pts[0], stroke);
        const texts = [];
        if (o.label) {
          const at = o.labelAt || [(pts[0][0] + pts[1][0]) / 2 - 40, (pts[0][1] + pts[1][1]) / 2 - 44];
          const d = div("t free", cam, `${id}-${key}-text`);
          d.textContent = o.label;
          Object.assign(d.style, { left: at[0] + "px", top: at[1] + "px", color: stroke });
          texts.push("#" + d.id);
        }
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        return register(key, { kind: "arrow", g: grp, pts, texts, bbox: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs) || 1, h: Math.max(...ys) - Math.min(...ys) || 1 } });
      }
      function arrowHead(grp, a, b, stroke) {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 18;
        grp.appendChild(prep(rc.linearPath(
          [[b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)], b, [b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)]],
          R({ stroke, strokeWidth: 3.5, roughness: 0.8 })
        )));
      }
      function drawIcon(grp, type, x, y, s, color) {
        const o = R({ strokeWidth: 2.5, roughness: 0.8, stroke: ink(color) });
        const add = (n) => grp.appendChild(prep(n));
        const cx = x + s / 2;
        switch (type) {
          case "person":
            add(rc.circle(cx, y + s * 0.28, s * 0.42, o));
            add(rc.arc(cx, y + s * 0.98, s * 0.8, s * 0.7, Math.PI, Math.PI * 2, false, o));
            break;
          case "people":
            drawIcon(grp, "person", x - s * 0.22, y + s * 0.08, s * 0.8, color);
            drawIcon(grp, "person", x + s * 0.42, y + s * 0.08, s * 0.8, color);
            break;
          case "lock":
            add(rc.rectangle(x + s * 0.15, y + s * 0.45, s * 0.7, s * 0.5, o));
            add(rc.arc(cx, y + s * 0.45, s * 0.46, s * 0.6, Math.PI, Math.PI * 2, false, o));
            break;
          case "server":
            add(rc.rectangle(x + s * 0.12, y, s * 0.76, s * 0.3, o));
            add(rc.rectangle(x + s * 0.12, y + s * 0.35, s * 0.76, s * 0.3, o));
            add(rc.rectangle(x + s * 0.12, y + s * 0.7, s * 0.76, s * 0.3, o));
            break;
          case "laptop":
            add(rc.rectangle(x + s * 0.14, y + s * 0.12, s * 0.72, s * 0.5, o));
            add(rc.linearPath([[x, y + s * 0.78], [x + s, y + s * 0.78]], o));
            break;
          case "doc":
            add(rc.linearPath([[x + s * 0.18, y], [x + s * 0.6, y], [x + s * 0.82, y + s * 0.22], [x + s * 0.82, y + s], [x + s * 0.18, y + s], [x + s * 0.18, y]], o));
            [0.4, 0.58, 0.76].forEach((f) => add(rc.linearPath([[x + s * 0.3, y + s * f], [x + s * 0.7, y + s * f]], o)));
            break;
          case "db":
            add(rc.ellipse(cx, y + s * 0.14, s * 0.8, s * 0.26, o));
            add(rc.linearPath([[x + s * 0.1, y + s * 0.14], [x + s * 0.1, y + s * 0.86]], o));
            add(rc.linearPath([[x + s * 0.9, y + s * 0.14], [x + s * 0.9, y + s * 0.86]], o));
            add(rc.arc(cx, y + s * 0.86, s * 0.8, s * 0.26, 0, Math.PI, false, o));
            break;
          case "check":
            add(rc.linearPath([[x + s * 0.1, y + s * 0.55], [x + s * 0.4, y + s * 0.85], [x + s * 0.92, y + s * 0.15]], { ...o, stroke: INK.green, strokeWidth: 4 }));
            break;
          case "cross":
            add(rc.linearPath([[x + s * 0.15, y + s * 0.15], [x + s * 0.85, y + s * 0.85]], { ...o, stroke: INK.red, strokeWidth: 4 }));
            add(rc.linearPath([[x + s * 0.85, y + s * 0.15], [x + s * 0.15, y + s * 0.85]], { ...o, stroke: INK.red, strokeWidth: 4 }));
            break;
          case "warning":
            add(rc.polygon([[cx, y + s * 0.05], [x + s * 0.95, y + s * 0.92], [x + s * 0.05, y + s * 0.92]], { ...o, stroke: INK.orange }));
            add(rc.linearPath([[cx, y + s * 0.35], [cx, y + s * 0.65]], { ...o, stroke: INK.orange }));
            add(rc.circle(cx, y + s * 0.78, s * 0.06, { ...o, stroke: INK.orange }));
            break;
          case "clock":
            add(rc.circle(cx, y + s / 2, s * 0.9, o));
            add(rc.linearPath([[cx, y + s * 0.2], [cx, y + s / 2], [x + s * 0.72, y + s * 0.62]], o));
            break;
          case "cloud":
            add(rc.arc(x + s * 0.32, y + s * 0.62, s * 0.5, s * 0.5, Math.PI * 0.5, Math.PI * 1.6, false, o));
            add(rc.arc(x + s * 0.56, y + s * 0.45, s * 0.56, s * 0.6, Math.PI * 1.05, Math.PI * 2.0, false, o));
            add(rc.arc(x + s * 0.76, y + s * 0.64, s * 0.42, s * 0.46, Math.PI * 1.5, Math.PI * 2.5, false, o));
            add(rc.linearPath([[x + s * 0.3, y + s * 0.87], [x + s * 0.78, y + s * 0.87]], o));
            break;
          case "dot":
          default:
            add(rc.circle(cx, y + s / 2, s * 0.32, { ...o, stroke: INK.navy }));
        }
      }
      function icon(key, o) {
        const grp = g(key);
        const s = o.size || 64;
        drawIcon(grp, o.type, o.x, o.y, s, o.color);
        return register(key, { kind: "icon", g: grp, bbox: { x: o.x, y: o.y, w: s, h: s } });
      }
      function table(key, o) {
        const rowH = o.rowH || 72, cols = o.cols, x0 = o.x, y0 = o.y;
        const w = cols.reduce((a, b) => a + b, 0), h = rowH * o.rows.length;
        const frame = g(key);
        if (o.header !== false) washRect(frame, { x: x0, y: y0, w, h: rowH }, o.headerWash || "yellow", 8);
        frame.appendChild(prep(rc.rectangle(x0, y0, w, h, R())));
        let cx = x0;
        cols.slice(0, -1).forEach((cw) => {
          cx += cw;
          frame.appendChild(prep(rc.linearPath([[cx, y0], [cx, y0 + h]], R({ strokeWidth: 2, roughness: 0.9 }))));
        });
        const rows = [];
        o.rows.forEach((row, ri) => {
          const rg = g(`${key}-r${ri}`);
          if (ri > 0) rg.appendChild(prep(rc.linearPath([[x0, y0 + rowH * ri], [x0 + w, y0 + rowH * ri]], R({ strokeWidth: 2, roughness: 0.9 }))));
          if (o.rowWash && o.rowWash[ri]) washRect(rg, { x: x0, y: y0 + rowH * ri, w, h: rowH }, o.rowWash[ri], 8);
          let x = x0;
          const texts = [];
          row.forEach((cell, ci) => {
            const t = label(`${key}-r${ri}c${ci}`, { x, y: y0 + rowH * ri, w: cols[ci], h: rowH }, {
              title: String(cell), size: o.size || 28, padX: 18, padY: (rowH - (o.size || 28) * 1.3) / 2, align: (o.align && o.align[ci]) || "left",
              plain: !(ri === 0 && o.header !== false),
            });
            if (ri === 0 && o.header !== false) document.querySelector(t).classList.add("head");
            texts.push(t);
            x += cols[ci];
          });
          rows.push({ g: rg, texts, bbox: { x: x0, y: y0 + rowH * ri, w, h: rowH } });
        });
        const header = o.header !== false ? [rows.shift()] : [];
        return register(key, {
          kind: "table", g: frame, bbox: { x: x0, y: y0, w, h },
          texts: header.flatMap((r) => r.texts), parts: header.map((r) => ({ g: r.g })).concat([]), rows,
        });
      }
      function list(key, o) {
        const gap = o.gap || 70, size = o.size || 34;
        const rows = o.items.map((it, i) => {
          const item = typeof it === "string" ? { text: it } : it;
          const rg = g(`${key}-i${i}`);
          const y = o.y + i * gap;
          drawIcon(rg, item.mark || "dot", o.x, y + 2, size * 1.1, item.color);
          const d = div("t free", cam, `${id}-${key}-i${i}-text`);
          d.textContent = item.text;
          Object.assign(d.style, { left: o.x + size * 1.6 + "px", top: y - 4 + "px", fontSize: size + "px", color: ink(item.color) });
          if (o.w) Object.assign(d.style, { width: o.w + "px", whiteSpace: "normal" });
          return { g: rg, texts: ["#" + d.id], bbox: { x: o.x, y: y - 8, w: o.w || 900, h: size * 1.5 } };
        });
        return register(key, { kind: "list", rows, bbox: { x: o.x, y: o.y, w: o.w || 900, h: gap * o.items.length } });
      }
      function code(key, o) {
        const lineH = o.lineH || 44, pad = 22, head = o.title ? 56 : 0;
        const b = { x: o.x, y: o.y, w: o.w, h: head + pad * 2 + lineH * o.lines.length };
        const frame = g(key);
        washRect(frame, b, o.wash || "white", 12);
        frame.appendChild(prep(rc.rectangle(b.x, b.y, b.w, b.h, R())));
        const texts = [];
        if (o.title) {
          const d = div("t free mono", cam, `${id}-${key}-title`);
          d.textContent = o.title;
          Object.assign(d.style, { left: b.x + pad + "px", top: b.y + 14 + "px", color: INK.muted });
          texts.push("#" + d.id);
          frame.appendChild(prep(rc.linearPath([[b.x, b.y + head], [b.x + b.w, b.y + head]], R({ strokeWidth: 2 }))));
        }
        const rows = o.lines.map((line, i) => {
          const rg = g(`${key}-l${i}`);
          const kind = line.startsWith("+") ? "add" : line.startsWith("-") ? "del" : "ctx";
          const y = b.y + head + pad + i * lineH;
          if (kind !== "ctx") el("rect", { x: b.x + 8, y: y - 2, width: b.w - 16, height: lineH, rx: 6, fill: kind === "add" ? "#d3f0dc" : "#fbd9d3", opacity: 0, class: "wash" }, rg);
          const d = div("t free mono code-line " + kind, cam, `${id}-${key}-l${i}-text`);
          d.textContent = line;
          Object.assign(d.style, { left: b.x + pad + "px", top: y + "px", lineHeight: lineH + "px" });
          return { g: rg, texts: ["#" + d.id], bbox: { x: b.x + 8, y: y - 2, w: b.w - 16, h: lineH } };
        });
        return register(key, { kind: "code", g: frame, bbox: b, texts, rows });
      }
      function image(key, o) {
        const grp = g(key);
        const im = el("image", { href: o.src, x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: o.fit || "xMidYMid meet", opacity: 0, class: "wash" }, grp);
        im.setAttribute("data-full", "1");
        grp.appendChild(prep(rc.rectangle(o.x - 6, o.y - 6, o.w + 12, o.h + 12, R())));
        return register(key, { kind: "image", g: grp, bbox: { x: o.x, y: o.y, w: o.w, h: o.h } });
      }

      // ---------- choreography ----------
      function strokesIn(grp, t, d) {
        if (!grp) return;
        const paths = grp.querySelectorAll(":scope > g > path, :scope > path");
        if (paths.length) tl.to(paths, { strokeDashoffset: 0, duration: d, ease: "power1.inOut", stagger: Math.min(0.08, d / paths.length / 2) }, t);
        const washes = grp.querySelectorAll(":scope > .wash");
        if (washes.length) tl.to(washes, { opacity: (i, n) => (n.getAttribute("data-full") ? 1 : 0.9), duration: 0.6, ease: "power1.out" }, t + 0.2);
      }
      function textsIn(sels, t) {
        sels.forEach((s, i) => tl.fromTo(s, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, t + i * 0.1));
      }
      function get(key) {
        const it = items[key];
        if (!it) throw new Error(`Unknown element "${key}" on board "${id}"`);
        return it;
      }
      // draw(): frame, wash and text. Lists also reveal their items; tables and code reveal rows only
      // with { items: true } or per-row drawItem() calls, so rows can land on their own cues.
      function draw(key, at, { dur = 0.8, items: withItems, gap = 0.35 } = {}) {
        const t = cue(at), it = get(key);
        strokesIn(it.g, t, dur);
        (it.parts || []).forEach((p) => strokesIn(p.g, t, dur));
        textsIn(it.texts, t + 0.3);
        const auto = withItems ?? it.kind === "list";
        if (auto && it.rows) it.rows.forEach((_, i) => drawItem(key, i, t + 0.3 + i * gap));
        return B;
      }
      function drawItem(key, index, at, { dur = 0.5 } = {}) {
        const t = cue(at), it = get(key);
        const row = it.rows && it.rows[index];
        if (!row) throw new Error(`Element "${key}" has no item ${index}`);
        strokesIn(row.g, t, dur);
        textsIn(row.texts, t + 0.15);
        return B;
      }
      function drawAll(keys, at, gap = 0.25) {
        keys.forEach((k, i) => draw(k, cue(at) + i * gap));
        return B;
      }
      function bboxOf(target) {
        if (Array.isArray(target)) return union(target.map(bboxOf));
        if (typeof target === "string" && target.includes(":")) {
          const [k, i] = target.split(":");
          const row = (get(k).rows || [])[Number(i)];
          if (!row) throw new Error(`"${target}": ${k} has no item ${i}`);
          return row.bbox;
        }
        if (typeof target === "string") return get(target).bbox;
        return target;
      }
      function focus(target, at, { max = 1.5, dur = 1.1 } = {}) {
        const b = bboxOf(target);
        const s = Math.min(max, (0.86 * 1920) / b.w, (0.8 * 820) / b.h);
        tl.to(cam, { scale: s, x: 960 - s * (b.x + b.w / 2), y: 430 - s * (b.y + b.h / 2), duration: dur, ease: "power2.inOut" }, cue(at));
        return B;
      }
      function reset(at, { dur = 1 } = {}) {
        tl.to(cam, { scale: 1, x: 0, y: 0, duration: dur, ease: "power2.inOut" }, cue(at));
        return B;
      }
      let marks = 0;
      function scribble(target, at, until, { color = "red", pad = [60, 46], shape = "ellipse" } = {}) {
        const b = bboxOf(target);
        const grp = g(`mark${marks++}`);
        const o = R({ stroke: ink(color), strokeWidth: 4.5, roughness: 1.8 });
        if (shape === "underline") grp.appendChild(prep(rc.linearPath([[b.x - 6, b.y + b.h + 8], [b.x + b.w + 6, b.y + b.h + 4]], o)));
        else grp.appendChild(prep(rc.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w + pad[0], b.h + pad[1], o)));
        tl.to(grp.querySelectorAll("path"), { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut" }, cue(at));
        if (until != null) tl.to(grp, { opacity: 0, duration: 0.4 }, cue(until));
        return B;
      }
      function pulse(key, at, until, { color = "red", gap = 0.25, speed = 500 } = {}) {
        const it = get(key);
        if (it.kind !== "arrow") throw new Error(`pulse() needs an arrow, "${key}" is a ${it.kind}`);
        const pts = it.pts;
        const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
        const total = segs.reduce((a, b) => a + b, 0);
        const travel = total / speed;
        const t0 = cue(at), t1 = cue(until);
        const dot = el("circle", { cx: pts[0][0], cy: pts[0][1], r: 9, fill: ink(color), opacity: 0 }, svg);
        const repeat = Math.max(0, Math.floor((t1 - t0) / (travel + gap)) - 1);
        const keyframes = pts.slice(1).map((p, i) => ({ attr: { cx: p[0], cy: p[1] }, duration: (segs[i] / total) * travel, ease: "none" }));
        tl.set(dot, { opacity: 1 }, t0);
        const run = gsap.timeline({ repeat, repeatDelay: gap });
        run.set(dot, { attr: { cx: pts[0][0], cy: pts[0][1] } });
        keyframes.forEach((k) => run.to(dot, k));
        tl.add(run, t0);
        tl.to(dot, { opacity: 0, duration: 0.2 }, t1);
        return B;
      }
      function show(at, { title = true } = {}) {
        const t = cue(at);
        if (current && current !== B) tl.to(current.root, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, t);
        tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut", immediateRender: false }, t);
        if (title && items.title) draw("title", t + 0.1);
        if (title && items.kicker) draw("kicker", t + 0.4);
        current = B;
        return B;
      }

      const B = { id, root, cam, svg, items, box, chip, text, arrow, icon, table, list, code, image, show, draw, drawItem, drawAll, focus, reset, scribble, pulse };
      if (opts.title) text("title", { x: 80, y: 40, text: opts.title, size: 72, bold: true });
      if (opts.kicker) text("kicker", { x: 84, y: 138, text: opts.kicker, size: 30, color: "muted" });
      return B;
    }

    function stamp(textValue, at, { sub, color = "red", until } = {}) {
      const t = cue(at);
      const n = stamps++;
      const s = div("stamp", stage, "stamp" + n);
      s.textContent = textValue;
      s.style.color = ink(color);
      s.style.borderColor = ink(color);
      s.setAttribute("data-layout-allow-overlap", "");
      s.setAttribute("data-layout-allow-occlusion", "");
      tl.to(veil, { opacity: 1, duration: 0.5 }, t - 0.2);
      tl.fromTo(s, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false }, t);
      if (sub) {
        const d = div("stamp-sub", stage, "stamp-sub" + n);
        d.textContent = sub;
        tl.fromTo(d, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, immediateRender: false }, t + 0.6);
        if (until != null) tl.to(d, { opacity: 0, duration: 0.3 }, cue(until));
      }
      if (until != null) {
        tl.to([s, veil], { opacity: 0, duration: 0.4 }, cue(until));
      }
    }

    function buildCaptions() {
      timing.sentences.forEach((words, i) => {
        const s = div("sentence", capBox, "s" + i);
        words.forEach((w, j) => {
          const sp = document.createElement("span");
          sp.id = `s${i}w${j}`;
          sp.textContent = w.t + " ";
          s.appendChild(sp);
        });
        const next = timing.sentences[i + 1];
        tl.set(s, { opacity: 1 }, Math.max(0, words[0].s - 0.15));
        tl.set(s, { opacity: 0 }, next ? next[0].s - 0.15 : timing.duration);
        words.forEach((w, j) => {
          tl.set(`#s${i}w${j}`, { color: "#1f2a44", backgroundColor: "rgba(255, 224, 102, 0.85)" }, w.s);
          tl.set(`#s${i}w${j}`, { backgroundColor: "rgba(255, 224, 102, 0)" }, Math.max(w.e, w.s + 0.12));
        });
      });
    }

    function finish() {
      if (captions) buildCaptions();
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
      tl.seek(0);
    }

    return { tl, cue, board, stamp, finish, duration: timing.duration, cues: timing.cues };
  }

  window.Sketch = { create, INK, WASH };
})();
