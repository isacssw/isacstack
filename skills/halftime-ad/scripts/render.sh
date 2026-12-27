#!/bin/sh
# render.sh <film folder> <name> <frames> <out.mp4> <sound.wav> [WxH] : resumable render, then encode.
# Env: TAPS=2 RAYS=32 FPS=24 CRF=14 FAST="370-372 512-515" FRAMES_DIR=<film folder>/frames
set -eu
[ $# -ge 5 ] || { sed -n 2,3p "$0" >&2; exit 2; }
abs() { echo "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; }
F=$(cd "$1" && pwd); NAME=$2; N=$3; OUT=$(abs "$4"); SND=$(abs "$5"); SIZE=${6:-1920x1080}
[ -f "$SND" ] || { echo "no sound file: $SND" >&2; exit 1; }
D=${FRAMES_DIR:-$F/frames}; mkdir -p "$D"; D=$(cd "$D" && pwd); T=${TAPS:-2}; P=${RAYS:-32}
K="$NAME $SIZE taps=$T rays=$P"
[ ! -f "$D/settings" ] || [ "$(cat "$D/settings")" = "$K" ] || { echo "$D holds frames made with other settings: $(cat "$D/settings")" >&2; exit 1; }
echo "$K" > "$D/settings"
export BLOODSHOT_DENOISE=oidn BLOODSHOT_OIDN_LIB="${HALFTIME_HOME:-$HOME/.cache/halftime-ad}/oidn-2.5.1.arm64.macos/lib/libOpenImageDenoise.dylib"
cd "$F/bloodshot"
run() { # first last taps
  L=""; i=$1; while [ $i -le $2 ]; do [ $i -ge $N ] || [ -s "$D/f$i.png" ] || L="$L,f$i"; i=$((i+1)); done
  [ -z "$L" ] || { BLOODSHOT_SPP=$P "./target/$NAME" --size "$SIZE" --scale 1 --shutter-samples $3 --stills "$D" --at "${L#,}" > "$D/log" 2>&1 || { tail -5 "$D/log" >&2; exit 1; }; echo "frames $1-$2 done"; }
}
Q=$((T*4)); [ $Q -le 16 ] || Q=16 # Bloodshot takes 16 at most
for R in ${FAST:-}; do run "${R%-*}" "${R#*-}" $Q; done
s=0; while [ $s -lt $N ]; do e=$((s+59)); [ $e -lt $N ] || e=$((N-1)); run $s $e $T; s=$((s+60)); done
ffmpeg -v error -y -framerate "${FPS:-24}" -start_number 0 -i "$D/f%d.png" -i "$SND" -frames:v "$N" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf "${CRF:-14}" -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -movflags +faststart -shortest "$OUT"
echo "wrote $OUT"
