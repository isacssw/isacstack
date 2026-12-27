"""Design voices for a film and hear them in it. Run through voice.sh.

  take cast.json [--takes 5] [--only NAME]      several takes of every voice; keeps the best of each
  mix  cast.json --film F --bed B [--lufs -16]  one film per voice and cast, and compare.mp4

Everything lands in voices/ beside cast.json. The format is in references/voice.md."""
import argparse, difflib, json, re, subprocess, tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 48000
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"


def words(text):
    return [w for w in (re.sub(r"[^\w]", "", x.lower()) for x in re.split(r"[\s\-]+", text)) if w]


def load(path):
    cast = json.loads(path.read_text())
    if bool(cast["lines"]) != bool(cast["voices"]):
        raise SystemExit("give both lines and voices, or leave both empty for a film without a voice")
    ids = [l["id"] for l in cast["lines"]]
    if len(set(ids)) != len(ids):
        raise SystemExit("two lines share an id")
    for name in [*cast["voices"], *cast.get("casts", {}), *ids]:
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
            raise SystemExit(f"use lowercase letters, digits and dashes in names: {name!r}")
    if shared := set(cast["voices"]) & set(cast.get("casts", {})):
        raise SystemExit(f"a voice and a cast share a name: {', '.join(shared)}")
    for name, parts in cast.get("casts", {}).items():
        if set(parts) != set(ids) or not set(parts.values()) <= set(cast["voices"]):
            raise SystemExit(f"cast {name!r} must give every line one of the voices")
    return cast


def level(x, rate):
    n = int(0.02 * rate)
    return np.sqrt(np.convolve(x**2, np.ones(n) / n, "same"))


def quietest(e, a, b):
    """Middle of the longest quiet stretch between two samples."""
    b = max(b, a + 1)
    best, start = (0, (a + b) // 2), None
    for i in range(a, b + 1):
        quiet = i < b and i < len(e) and e[i] < 0.012
        if quiet and start is None:
            start = i
        elif not quiet and start is not None:
            best = max(best, (i - start, (start + i) // 2))
            start = None
    return best[1]


def split(x, rate, lines, heard):
    """Cut one take into its lines, using the words the transcriber heard as anchors."""
    want = [(w, i) for i, l in enumerate(lines) for w in words(l["text"])]
    got = [(w, h) for h in heard for w in words(h[0])[:1]]
    a_words, b_words = [w for w, _ in want], [w for w, _ in got]
    score = difflib.SequenceMatcher(None, " ".join(a_words), " ".join(b_words)).ratio()
    spans = {}
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a_words, b_words, False).get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for i, j in zip(range(i1, i2), range(j1, j2)):
                spans.setdefault(want[i][1], []).append(got[j][1])
    if len(spans) != len(lines):
        return score, None
    e, cuts = level(x, rate), [0]
    for i in range(len(lines) - 1):
        a, b = spans[i][-1], spans[i + 1][0]
        cuts.append(quietest(e, int((a[1] + a[2]) / 2 * rate), int((b[1] + b[2]) / 2 * rate)))
    out = []
    for a, b in zip(cuts, [*cuts[1:], len(x)]):
        on = np.where(e[a:b] > 0.014)[0]
        if not len(on):
            return score, None
        y = resample_poly(x[a:b][max(0, on[0] - int(0.03 * rate)) : on[-1] + int(0.1 * rate)], SR, rate)
        fade_in, fade_out = min(384, len(y)), min(2880, len(y))
        y[:fade_in] *= np.linspace(0, 1, fade_in)
        y[-fade_out:] *= np.linspace(1, 0, fade_out)
        out.append(y / np.abs(y).max())
    return score, out


def take(cast, out, takes, only):
    import mlx.core as mx
    from faster_whisper import WhisperModel
    from huggingface_hub import snapshot_download
    from mlx_audio.tts.utils import load_model

    voices = {n: b for n, b in cast["voices"].items() if not only or n == only}
    if not voices:
        raise SystemExit(f"no voice called {only!r}")
    tts, ear = load_model(snapshot_download(MODEL)), WhisperModel("base.en", device="cpu", compute_type="int8")
    script = "\n\n".join(l["text"] for l in cast["lines"])
    report_file = out / "report.json"
    report = json.loads(report_file.read_text()) if report_file.exists() else {}
    failed = []
    for name, brief in voices.items():
        tries, every = [], []
        for seed in range(takes):
            mx.random.seed(100 + seed)
            x = np.concatenate([np.array(r.audio) for r in tts.generate_voice_design(text=script, language="English", instruct=brief, temperature=0.9)])
            x = x / max(np.abs(x).max(), 1e-6)
            segments, _ = ear.transcribe(resample_poly(x, 16000, tts.sample_rate).astype("float32"), word_timestamps=True)
            heard = [(w.word, w.start, w.end) for s in segments for w in s.words]
            every.append("".join(h[0] for h in heard).strip())
            score, parts = split(x, tts.sample_rate, cast["lines"], heard)
            if parts:
                over = sum(max(0, len(p) / SR - l.get("max", 1e9)) for p, l in zip(parts, cast["lines"]))
                tries.append((round(score, 2), -round(over, 2), -seed, parts, every[-1]))
        if not tries:
            failed.append(name)
            print(f"{name}: no usable take. Reword the brief or a line")
            continue
        score, over, seed, parts, text = max(tries, key=lambda t: t[:3])
        folder = out / name
        folder.mkdir(parents=True, exist_ok=True)
        seconds = {}
        for l, p in zip(cast["lines"], parts):
            sf.write(folder / f"{l['id']}.wav", p, SR)
            seconds[l["id"]] = round(len(p) / SR, 2)
        long = [l["id"] for l in cast["lines"] if seconds[l["id"]] > l.get("max", 1e9)]
        report[name] = {"brief": brief, "text": {l["id"]: l["text"] for l in cast["lines"]}, "take": -seed, "words_right": score, "heard": text, "every_take": every, "seconds": seconds, "too_long": long}
        report_file.write_text(json.dumps(report, indent=2))
        print(f"{name}: words {score:.0%}, heard {text!r}, seconds {seconds}" + (f"  TOO LONG: {', '.join(long)}" if long else ""), flush=True)
    if failed:
        raise SystemExit(1)


def band(x, lo=None, hi=None):
    kind = "band" if lo and hi else "high" if lo else "low"
    return sosfilt(butter(2, [lo, hi] if lo and hi else lo or hi, kind, fs=SR, output="sos"), x, axis=0)


def polish(x):
    """Close-microphone sound: warm lows, even level."""
    x = band(x, 60)
    x = x + 0.25 * band(x, None, 180) + 0.15 * band(x, 3000, 8000)
    e = level(x, SR)
    x = x * np.where(e > 0.1, (0.1 / np.maximum(e, 1e-6)) ** 0.4, 1)
    return np.tanh(x / np.sqrt((x[e > 0.02] ** 2).mean()) * 0.17)


def loudness(path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", log)[-1])


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def seconds_of(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout)


def label(text, path):
    from PIL import Image, ImageDraw, ImageFont

    im = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    draw, font = ImageDraw.Draw(im), ImageFont.load_default(38)
    draw.rounded_rectangle((30, 30, 70 + draw.textlength(text, font=font), 96), 12, fill=(0, 0, 0, 210))
    draw.text((50, 38), text, font=font, fill="white")
    im.save(path)


def mix(cast, out, film, bed_file, lufs, tmp):
    versions = {v: {l["id"]: v for l in cast["lines"]} for v in cast["voices"]} | cast.get("casts", {})
    lost = sorted({f"{v}/{i}" for parts in versions.values() for i, v in parts.items() if not (out / v / f"{i}.wav").exists()})
    if lost:
        raise SystemExit(f"no take yet for: {', '.join(lost)}")
    file = out / "report.json"
    report, now = json.loads(file.read_text()) if versions else {}, {l["id"]: l["text"] for l in cast["lines"]}
    versions = versions or {"no-voice": {}}
    if old := [v for v, brief in cast["voices"].items() if report[v]["brief"] != brief or report[v]["text"] != now]:
        raise SystemExit(f"the brief or a line changed, so run take again for: {', '.join(old)}")
    total = seconds_of(film)
    size = int(total * SR)
    ffmpeg("-i", bed_file, "-ar", SR, "-ac", 2, "-c:a", "pcm_f32le", tmp / "bed.wav")
    bed, _ = sf.read(tmp / "bed.wav")
    loud = loudness(tmp / "bed.wav")
    bed = np.pad(bed[:size], ((0, max(0, size - len(bed))), (0, 0))) * (10 ** ((-18 - loud) / 20) if loud > -60 else 1)
    t = np.arange(int(0.9 * SR)) / SR
    echo = np.random.default_rng(1).standard_normal((len(t), 2)) * np.exp(-t / 0.18)[:, None]
    echo = band(echo, 180, 5200)
    echo /= np.sqrt((echo**2).sum(0))
    windows, reel = [], []
    for l in sorted(cast["lines"], key=lambda l: l["at"]):
        a, b = max(0, l["at"] - 0.5), min(total, l["at"] + l.get("max", 3) + 0.4)
        if windows and a <= windows[-1][1] + 0.3:
            windows[-1][1] = max(b, windows[-1][1])
        else:
            windows.append([a, b])
    for n, (name, parts) in enumerate(versions.items(), 1):
        voice = np.zeros((size, 2))
        for l in cast["lines"]:
            x, _ = sf.read(out / parts[l["id"]] / f"{l['id']}.wav")
            x, room, i = polish(x), l.get("room", 0.1), int(l["at"] * SR)
            if i + len(x) > size:
                print(f"{name}: line {l['id']!r} runs past the end of the film")
            y = np.stack([np.pad(x, (0, len(echo) - 1)) + room * fftconvolve(x, echo[:, c]) for c in (0, 1)], 1)[: max(0, size - i)]
            voice[i : i + len(y)] += y
        smooth = int(0.15 * SR)
        duck = np.convolve(np.clip(level(voice[:, 0], SR) / 0.08, 0, 1), np.ones(smooth) / smooth, "same")
        raw, wav = tmp / "raw.wav", out / f"{name}.wav"
        sf.write(raw, bed * (1 - 0.5 * duck)[:, None] + voice, SR, subtype="FLOAT")
        ffmpeg("-i", raw, "-af", f"volume={lufs - loudness(raw):.2f}dB,alimiter=limit=0.8:attack=4:release=80:level=false,aresample={SR}", "-c:a", "pcm_s16le", wav)
        ffmpeg("-i", film, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", "-shortest", out / f"{name}.mp4")
        print(f"{n} {name}: {loudness(wav):.1f} LUFS", flush=True)
        if not windows:
            return
        label(f"{n}  {name.replace('-', ' ')}", tmp / "label.png")
        cut = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03[a{i}];" for i, (a, b) in enumerate(windows))
        joined = "".join(f"[v{i}][a{i}]" for i in range(len(windows)))
        fit = "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:-1:-1,setsar=1"
        ffmpeg("-i", out / f"{name}.mp4", "-i", tmp / "label.png", "-filter_complex", f"{cut}{joined}concat=n={len(windows)}:v=1:a=1[v][a];[v]{fit}[s];[s][1:v]overlay[o]",
               "-map", "[o]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", tmp / f"{n}.mp4")
        reel.append(f"file '{n}.mp4'")
    (tmp / "reel.txt").write_text("\n".join(reel))
    ffmpeg("-f", "concat", "-safe", "0", "-i", tmp / "reel.txt", "-c", "copy", "-movflags", "+faststart", out / "compare.mp4")
    print("wrote", out / "compare.mp4")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="do", required=True)
    a = sub.add_parser("take"); a.add_argument("cast", type=Path); a.add_argument("--takes", type=int, default=5); a.add_argument("--only")
    a = sub.add_parser("mix"); a.add_argument("cast", type=Path); a.add_argument("--film", type=Path, required=True); a.add_argument("--bed", type=Path, required=True); a.add_argument("--lufs", type=float, default=-16)
    args = p.parse_args()
    cast, out = load(args.cast), args.cast.resolve().parent / "voices"
    out.mkdir(exist_ok=True)
    if args.do == "take":
        take(cast, out, args.takes, args.only)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            mix(cast, out, args.film, args.bed, args.lufs, Path(tmp))
