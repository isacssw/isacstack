#!/bin/sh
# qa.sh <film folder> <film.mp4> : format, flashing and sound of the finished file. Exits 1 on a FAIL; LOOK lines need a reason.
set -eu
[ $# = 2 ] || { sed -n 2p "$0" >&2; exit 2; }
V=$(cd "$(dirname "$2")" && pwd)/$(basename "$2"); T=$(mktemp -d); trap 'rm -rf "${T:?}"' EXIT; cd "$1/bloodshot"
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate:format=duration -of compact=p=0 "$V"
R=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$V")
ffmpeg -v error -i "$V" -q:v 2 "$T/%05d.jpg"; ffmpeg -v error -i "$V" "$T/a.wav" || { echo "FAIL no sound"; exit 1; }
./scripts/bloodshot qa --frames "$T" --fps "$(python3 -c "print(round($R))")" --strict-small-patch --audio "$T/a.wav" --allow-sof-cut --json > "$T/qa.json" || true
python3 - "$T/qa.json" <<'P'
import json, sys
d = json.load(open(sys.argv[1])); p, a = d["picture"], d["audio"]; fps = p["fps"]
fail = []
if not p["passed"] or p["flash_spans"]: fail.append(f"flashing {p['flash_spans']}")
if a["integrated_lufs"] < -50: fail.append("silent")
if a["clipped_samples"]: fail.append(f"clipping, {a['clipped_samples']} samples")
if not -18 <= a["integrated_lufs"] <= -13: fail.append("loudness outside -18 to -13 LUFS")
print(f"flashing {'PASS' if p['passed'] else 'FAIL'}, {a['integrated_lufs']:.1f} LUFS, peak {a['true_peak_dbtp']:.1f} dBTP")
for kind in ("low_luma_spans", "frozen_spans"):
    for s in p[kind]: print(f"LOOK {kind[:-6]} picture {s['start_frame']/fps:.1f}-{s['end_frame']/fps:.1f} s")
for s in a["hf_floor_steps"]: print(f"LOOK sudden change in sound at {s['at_ms']/1000:.1f} s")
for k, ok in a["checks"].items():
    if not ok and k != "hf_floor": print(f"LOOK sound check: {k}")
for f in fail: print("FAIL", f)
sys.exit(bool(fail))
P
