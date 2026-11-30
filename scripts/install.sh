#!/usr/bin/env bash
# Install every isacstack skill for Claude Code and Codex by linking to this checkout.
# Usage: scripts/install.sh [--dry-run]
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"
dry=0
[ "${1:-}" = "--dry-run" ] && dry=1
stamp="$(date +%Y%m%d-%H%M%S)"
backup="$HOME/.isacstack/backup/$stamp"
agents="$HOME/.agents/skills"
claude="$HOME/.claude/skills"
codex="$HOME/.codex/skills"

run() { if [ "$dry" = 1 ]; then echo "would: $*"; else "$@"; fi; }

move_aside() {
  local path="$1" where="$2"
  run mkdir -p "$backup/$where"
  run mv "$path" "$backup/$where/"
  echo "backed up $path -> $backup/$where/"
  moved=1
}

moved=0
run mkdir -p "$agents" "$claude"

for dir in "$repo"/skills/*/; do
  name="$(basename "$dir")"
  [ -f "$dir/SKILL.md" ] || continue
  src="$repo/skills/$name"

  if [ -L "$agents/$name" ] && [ "$(readlink "$agents/$name")" = "$src" ]; then :;
  else
    [ -e "$agents/$name" ] || [ -L "$agents/$name" ] && move_aside "$agents/$name" agents
    run ln -s "$src" "$agents/$name"
  fi

  if [ -L "$claude/$name" ] && [ "$(readlink "$claude/$name")" = "../../.agents/skills/$name" ]; then :;
  else
    [ -e "$claude/$name" ] || [ -L "$claude/$name" ] && move_aside "$claude/$name" claude
    run ln -s "../../.agents/skills/$name" "$claude/$name"
  fi

  # Codex reads ~/.agents/skills; an older copy here would load twice.
  if [ -e "$codex/$name" ] || [ -L "$codex/$name" ]; then move_aside "$codex/$name" codex; fi
  echo "linked $name"
done

[ "$moved" = 1 ] && echo "Old copies are in $backup. Restore one by moving it back."
echo "Done. Next: run setup-bald-mode in a T3 thread on this machine."
