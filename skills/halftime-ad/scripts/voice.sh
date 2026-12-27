#!/bin/sh
# voice.sh take|mix cast.json ... : see voice.py
H=${HALFTIME_HOME:-$HOME/.cache/halftime-ad}
[ -x "$H/venv/bin/python" ] || { echo "run setup.sh first" >&2; exit 1; }
HF_HOME="$H/hf" HF_HUB_OFFLINE=1 exec "$H/venv/bin/python" "$(dirname "$0")/voice.py" "$@"
