#!/usr/bin/env python3
"""Checks a rendered launch video against the hard floor: format, loudness, dead air, frame fill, contrast.

Usage: check.py VIDEO.mp4 [--brand brand.json] [--sheet out.png]
Prints one PASS / FAIL / INCONCLUSIVE line per check and exits 1 if any check fails.
Needs ffmpeg and ffprobe on PATH. Standard library only.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

results = []


def report(name, verdict, detail):
    results.append(verdict)
    print(f"{verdict:<12} {name:<16} {detail}")


def run(args):
    return subprocess.run(args, capture_output=True, text=True)


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    return json.loads(out.stdout)


def gray_frames(path, w, h, fps):
    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE,
    )
    size = w * h
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        yield buf
    proc.wait()


def luminance(hex_color):
    h = hex_color.lstrip("#")[:6]
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast(a, b):
    la, lb = sorted([luminance(a), luminance(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--brand", help="brand.json, for the contrast check")
    ap.add_argument("--sheet", help="write a 2-fps contact sheet here")
    a = ap.parse_args()
    path = a.video

    info = probe(path)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    mb = int(info["format"]["size"]) / 1e6
    w, h = int(v["width"]), int(v["height"])
    num, den = (int(x) for x in v["r_frame_rate"].split("/"))
    fps = num / den

    ok_fmt = v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p" and fps >= 29.9 and min(w, h) >= 1080
    report("format", "PASS" if ok_fmt else "FAIL", f"{w}x{h} {v['codec_name']} {v.get('pix_fmt')} {fps:.2f} fps")
    report("duration", "PASS" if 15 <= dur <= 45 else "FAIL", f"{dur:.1f} s (15-45)")
    report("size", "PASS" if mb <= 20 else "FAIL", f"{mb:.1f} MB (<= 20)")

    if not au:
        report("audio", "FAIL", "no audio stream")
    else:
        lo = run(["ffmpeg", "-nostats", "-i", path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]).stderr
        summary = lo[lo.rfind("Summary:"):]
        i = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
        tp = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summary)
        if not i or not tp:
            report("loudness", "INCONCLUSIVE", "could not read ebur128 summary")
        else:
            li, pk = float(i.group(1)), float(tp.group(1))
            good = -16 <= li <= -9 and pk <= -0.5
            report("loudness", "PASS" if good else "FAIL", f"{li} LUFS (-16..-9), true peak {pk} dBFS (<= -0.5)")
        sil = run(["ffmpeg", "-nostats", "-i", path, "-af", "silencedetect=n=-45dB:d=0.7", "-f", "null", "-"]).stderr
        gaps = [(float(s), float(e)) for s, e in zip(re.findall(r"silence_start: (-?[\d.]+)", sil), re.findall(r"silence_end: ([\d.]+)", sil))]
        gaps = [g for g in gaps if g[0] < dur - 1.2]
        report("no dead audio", "FAIL" if gaps else "PASS", ", ".join(f"{s:.1f}-{e:.1f}s" for s, e in gaps) or "music runs to the end")

    sw = 192 if w >= h else 108
    sh = round(sw * h / w)
    frames = list(gray_frames(path, sw, sh, 4))
    if not frames:
        report("picture", "INCONCLUSIVE", "no frames decoded")
        return finish()

    def fill(buf):
        bg = sorted(buf)[len(buf) // 2]
        xs, ys = [], []
        for idx, px in enumerate(buf):
            if px > bg + 38:
                xs.append(idx % sw)
                ys.append(idx // sw)
        if len(xs) < 8:
            return 0.0
        xs.sort()
        ys.sort()
        k = max(1, len(xs) // 100)
        return ((xs[-k] - xs[k]) * (ys[-k] - ys[k])) / (sw * sh)

    fills = [fill(f) for f in frames]
    body = fills[int(len(fills) * 0.1): int(len(fills) * 0.85)] or fills
    med = sorted(body)[len(body) // 2]
    report("frame fill", "PASS" if med >= 0.25 else "FAIL", f"median content box {med:.0%} of frame (>= 25%)")

    first = fills[2] if len(fills) > 2 else fills[0]
    report("hook at 0.5 s", "PASS" if first >= 0.05 else "FAIL", f"content box {first:.0%} at 0.5 s (something on screen)")
    report("first frame", "PASS" if fills[0] >= 0.05 else "FAIL", f"content box {fills[0]:.0%} at 0.0 s (the feed's thumbnail is frame 0)")

    diffs = [sum(abs(x - y) for x, y in zip(p, q)) / len(p) for p, q in zip(frames, frames[1:])]
    still, worst, run_len = [], 0, 0
    for i, d in enumerate(diffs):
        run_len = run_len + 1 if d < 0.15 else 0
        t = (i + 1) / 4
        if run_len >= 7 and t < dur - 4:
            still.append(t)
        worst = max(worst, run_len)
    report("no dead picture", "FAIL" if still else "PASS", f"still for 1.75 s+ around {still[0]:.1f}s" if still else "something moves every 1.75 s before the end card")

    dark = [i / 4 for i, f in enumerate(frames) if max(f) < 30 and 0.5 < i / 4 < dur - 1.5]
    report("no black frames", "FAIL" if dark else "PASS", f"black at {dark[:5]}" if dark else "none")

    if a.brand:
        b = json.loads(Path(a.brand).read_text())["colors"]
        pairs = [(fg, bg) for fg in ("ink", "muted", "faint", "accent") for bg in ("canvas", "panel", "raised")]
        low = [f"{fg}/{bg} {contrast(b[fg], b[bg]):.1f}" for fg, bg in pairs if contrast(b[fg], b[bg]) < 4.5]
        report("contrast AA", "FAIL" if low else "PASS", ", ".join(low) or "every text token >= 4.5:1")
    else:
        report("contrast AA", "INCONCLUSIVE", "pass --brand brand.json")

    if a.sheet:
        cols = 8 if w >= h else 10
        rows = -(-int(dur * 2) // cols)
        run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vf", f"fps=2,scale={'400:-1' if w >= h else '216:-1'},tile={cols}x{rows}", "-frames:v", "1", a.sheet])
        print(f"{'':<12} {'sheet':<16} {a.sheet}")

    return finish()


def finish():
    if "FAIL" in results:
        print("\nFAIL")
        sys.exit(1)
    print("\nINCONCLUSIVE" if "INCONCLUSIVE" in results else "\nPASS")


if __name__ == "__main__":
    main()
