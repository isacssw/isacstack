"""Build a narrated explainer project: script.md -> Kokoro voice -> word timings -> index.html.

usage: python3 build.py <project_dir>

Voice and transcript are regenerated only when the narration text or voice settings change.
Whisper supplies timings only; caption text always comes from script.md.
"""

import difflib
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
HF_VERSION = "0.9.66"
KOKORO_PKG = "kokoro-onnx==0.6.1"
MODEL_DIR = Path(os.environ.get("EXPLAINER_KOKORO_DIR", Path.home() / ".cache/explainer-video/kokoro"))
MODEL_URLS = {
    "kokoro-v1.0.onnx": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    "voices-v1.0.bin": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}
LEAD_IN, TAIL = 0.6, 1.4
MAX_CAPTION_WORDS = 18
CUE = re.compile(r"\{(\w+)\}")
ENV = {**os.environ, "HYPERFRAMES_NO_TELEMETRY": "1", "DO_NOT_TRACK": "1"}


def fail(message):
    print(f"build: {message}", file=sys.stderr)
    sys.exit(1)


def parse_script(path):
    raw = re.sub(r"<!--.*?-->", "", path.read_text(), flags=re.S)
    lines = [ln for ln in raw.splitlines() if not ln.lstrip().startswith("#")]
    paragraphs = [" ".join(p.split()) for p in re.split(r"\n\s*\n", "\n".join(lines)) if p.strip()]
    words, cues, spoken = [], {}, []
    for para in paragraphs:
        clean = []
        for token in para.split():
            for name in CUE.findall(token):
                if name in cues:
                    fail(f"cue {{{name}}} is used twice in script.md")
                cues[name] = len(words)
            word = CUE.sub("", token)
            if word:
                words.append(word)
                clean.append(word)
        spoken.append(" ".join(clean))
    if not words:
        fail("script.md has no narration")
    return words, cues, spoken


def ensure_model():
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for name, url in MODEL_URLS.items():
        target = MODEL_DIR / name
        if target.exists():
            continue
        print(f"build: downloading {name} (one time)")
        subprocess.run(["curl", "-fL", "--retry", "2", "-o", str(target), url], check=True)


def synthesize(project, cfg, spoken):
    if not shutil.which("uv"):
        fail("uv is required for Kokoro TTS (https://docs.astral.sh/uv/)")
    ensure_model()
    assets = project / "assets"
    src = assets / "paragraphs.json"
    src.write_text(json.dumps(spoken, indent=1))
    raw = assets / "narration.wav"
    subprocess.run(
        ["uv", "run", "--quiet", "--no-project", "--python", "3.12", "--with", KOKORO_PKG, "--with", "soundfile",
         "python", "-I", str(SKILL / "scripts/speak.py"), str(MODEL_DIR), cfg["voice"], cfg["lang"],
         str(cfg["speed"]), str(cfg["paragraphPause"]), str(src), str(raw)],
        check=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
         f"adelay={int(LEAD_IN * 1000)}:all=1,apad=pad_dur={TAIL}", "-ar", "48000", str(assets / "voice.wav")],
        check=True,
    )


def transcribe(project):
    subprocess.run(
        ["npx", "-y", f"hyperframes@{HF_VERSION}", "transcribe", "assets/voice.wav", "--engine", "whisper", "--model", "small.en"],
        cwd=project, env=ENV, check=True,
    )


def norm(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


def align(words, heard):
    a = [norm(w) for w in words]
    b = [norm(h["text"]) for h in heard]
    times = [None] * len(words)
    for block in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(block.size):
            h = heard[block.b + k]
            times[block.a + k] = (h["start"], h["end"])
    known = [i for i, t in enumerate(times) if t]
    if not known:
        fail("could not align the transcript with script.md")
    for i, t in enumerate(times):
        if t:
            continue
        prev = max((k for k in known if k < i), default=None)
        nxt = min((k for k in known if k > i), default=None)
        lo = times[prev][1] if prev is not None else LEAD_IN
        hi = times[nxt][0] if nxt is not None else lo + 0.4 * (i - (prev or 0))
        left = prev if prev is not None else -1
        right = nxt if nxt is not None else len(words)
        step = (hi - lo) / (right - left)
        times[i] = (lo + step * (i - left - 1), lo + step * (i - left))
    return times, len(known) / len(words)


def split_caption(words, limit=MAX_CAPTION_WORDS):
    """Split long sentences at the comma closest to the middle so captions stay at two lines."""
    if len(words) <= limit:
        return [words]
    commas = [i for i, w in enumerate(words[:-1]) if w["t"].endswith((",", ";", ":")) and 3 <= i + 1 <= len(words) - 3]
    cut = min(commas, key=lambda i: abs(i + 1 - len(words) / 2)) + 1 if commas else len(words) // 2
    return split_caption(words[:cut], limit) + split_caption(words[cut:], limit)


def srt_time(t):
    ms = round(t * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    if len(sys.argv) != 2:
        fail("usage: build.py <project_dir>")
    project = Path(sys.argv[1]).resolve()
    cfg = {"title": "Explainer", "voice": "af_heart", "lang": "en-us", "speed": 1.0, "paragraphPause": 0.5}
    if (project / "video.json").exists():
        cfg.update(json.loads((project / "video.json").read_text()))
    (project / "assets").mkdir(exist_ok=True)
    words, cue_index, spoken = parse_script(project / "script.md")

    meta_path = project / "assets/voice.meta.json"
    fingerprint = hashlib.sha256(json.dumps([spoken, cfg["voice"], cfg["lang"], cfg["speed"], cfg["paragraphPause"]]).encode()).hexdigest()
    stale = not meta_path.exists() or json.loads(meta_path.read_text()).get("fingerprint") != fingerprint
    if stale or not (project / "assets/voice.wav").exists():
        synthesize(project, cfg, spoken)
        transcribe(project)
        meta_path.write_text(json.dumps({"fingerprint": fingerprint}))
    elif not (project / "assets/transcript.json").exists():
        transcribe(project)

    heard = json.loads((project / "assets/transcript.json").read_text())
    times, matched = align(words, heard)
    duration = float(subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(project / "assets/voice.wav")]).strip())

    sentences, current = [], []
    for word, (start, end) in zip(words, times):
        current.append({"t": word, "s": round(start, 3), "e": round(end, 3)})
        if re.search(r"[.?!]$", word) and len(current) > 2:
            sentences.append(current)
            current = []
    if current:
        sentences.append(current)
    sentences = [part for s in sentences for part in split_caption(s)]

    timing = {"duration": round(duration, 3), "cues": {n: round(times[i][0], 3) for n, i in cue_index.items()}, "sentences": sentences}
    (project / "assets/timing.json").write_text(json.dumps(timing, indent=1))

    (project / "renders").mkdir(exist_ok=True)
    srt = []
    for i, s in enumerate(sentences):
        end = min(s[-1]["e"] + 0.2, sentences[i + 1][0]["s"]) if i + 1 < len(sentences) else s[-1]["e"] + 0.2
        srt += [str(i + 1), f"{srt_time(s[0]['s'])} --> {srt_time(end)}", " ".join(w["t"] for w in s), ""]
    (project / "renders/captions.srt").write_text("\n".join(srt))

    html = (project / "src/index.template.html").read_text()
    html = (html.replace("/*TIMING*/null", json.dumps(timing))
                .replace("__DURATION__", str(round(duration, 3)))
                .replace("__TITLE__", cfg["title"]))
    (project / "index.html").write_text(html)

    print(json.dumps({"duration_s": round(duration, 1), "aligned": f"{matched:.0%}", "cues": timing["cues"]}, indent=1))
    if matched < 0.85:
        print("build: warning, under 85% of words aligned; cue times may drift. Check spelling of acronyms and numbers.", file=sys.stderr)


if __name__ == "__main__":
    main()
