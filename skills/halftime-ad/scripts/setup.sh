#!/bin/sh
# setup.sh <film folder> : Bloodshot in the folder, the denoiser and voice model in a shared cache. Safe to run again.
set -eu
[ $# = 1 ] || { echo "usage: $0 <film folder>" >&2; exit 2; }
[ "$(uname -sm)" = "Darwin arm64" ] || { echo "needs macOS on Apple Silicon" >&2; exit 1; }
for c in git curl ffmpeg uv; do command -v $c >/dev/null || { echo "missing: $c" >&2; exit 1; }; done
mkdir -p "$1"; F=$(cd "$1" && pwd); H=${HALFTIME_HOME:-$HOME/.cache/halftime-ad}; mkdir -p "$H"

[ -d "$F/bloodshot/.git" ] || git clone -q https://github.com/anomalyco/bloodshot "$F/bloodshot"
cd "$F/bloodshot"
[ -f target/.halftime-ready ] || { git checkout -q "${BLOODSHOT_REF:-45a007f}"; ./scripts/bloodshot setup; mkdir -p target; touch target/.halftime-ready; }

O=oidn-2.5.1.arm64.macos
[ -f "$H/$O/lib/libOpenImageDenoise.dylib" ] || curl -fsSL "https://github.com/RenderKit/oidn/releases/download/v2.5.1/$O.tar.gz" | tar xz -C "$H"

export HF_HOME="$H/hf"
[ -x "$H/venv/bin/python" ] || uv venv -q -p 3.12 "$H/venv"
uv pip install -q -p "$H/venv/bin/python" mlx-audio==0.6.13 mlx==0.33.0 transformers==5.27.1 huggingface-hub==2.8.0 faster-whisper==1.2.1 numpy==2.5.5 scipy==1.18.1 soundfile==0.14.0 pillow==13.0.0
"$H/venv/bin/python" - <<'P'
from huggingface_hub import snapshot_download
for m in ("mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16", "Systran/faster-whisper-base.en"): snapshot_download(m)
P
echo "ready: $F/bloodshot"
