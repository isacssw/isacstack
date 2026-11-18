#!/usr/bin/env bash
# Run the pinned HyperFrames CLI in a project with telemetry off. Upload commands are blocked:
# explainer content is internal and must not leave the machine.
set -euo pipefail
project="${1:?usage: hf.sh <project_dir> <command> [args...]}"
shift
case "${1:-}" in
  publish|share|cloud|lambda|cloudrun) echo "hf.sh: '$1' uploads content to a third party; blocked for internal explainers" >&2; exit 2 ;;
esac
cd "$project"
HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 exec npx -y hyperframes@0.9.66 "$@"
