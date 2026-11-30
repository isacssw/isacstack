#!/usr/bin/env bash
# Link a repo's local verify skills into the current checkout (local storage mode).
#
#   link-verify.sh               link every verify-* skill in this repo's store
#   link-verify.sh --init <app>  create the store and an empty verify-<app>, record
#                                `verify <owner>/<repo>: local` in ~/.isacstack/setup.md
#                                (override with ISACSTACK_SETUP), then link
#   link-verify.sh --where       print the store path and exit
#
# Run from anywhere inside the checkout. Safe to run again: it only adds what is missing.
# The store is ~/.isacstack/verify/<owner>/<repo>/ (override with VERIFY_STORE), keyed by
# the origin remote so every worktree of a clone finds the same skills. The links are
# hidden through the clone's .git/info/exclude, never .gitignore, so nothing shows up
# in `git status` or in a PR.
set -euo pipefail

top=$(git rev-parse --show-toplevel)
common=$(git rev-parse --path-format=absolute --git-common-dir)
url=$(git -C "$top" remote get-url origin 2>/dev/null || true)
if [[ -n $url ]]; then
  id=$(printf '%s' "$url" | sed -E 's#/*$##; s#\.git$##; s#.*[:/]([^/:]+/[^/:]+)$#\1#')
else
  id="local/$(basename "$(dirname "$common")")"
fi
store="${VERIFY_STORE:-$HOME/.isacstack/verify}/$id"

case "${1:-}" in
  --where) echo "$store"; exit 0 ;;
  --init)
    app="${2:?usage: link-verify.sh --init <app>}"
    mkdir -p "$store/verify-$app"
    [[ -d $store/.git ]] || git -C "$store" init -q
    [[ -f $store/package.json ]] || printf '{\n  "private": true,\n  "type": "module"\n}\n' > "$store/package.json"
    [[ -f $store/.gitignore ]] || printf 'node_modules/\n' > "$store/.gitignore"
    echo "store: $store (install playwright there: npm --prefix \"$store\" install -D playwright)"
    setup="${ISACSTACK_SETUP:-$HOME/.isacstack/setup.md}"
    if [[ ! -f $setup ]]; then
      echo "warning: no $setup; add \"verify $id: local\" once setup-bald-mode has written it" >&2
    elif grep -q "^verify $id:" "$setup"; then
      echo "setup: $(grep "^verify $id:" "$setup")"
    else
      echo "verify $id: local" >> "$setup"
      echo "setup: added \"verify $id: local\" to $setup"
    fi
    ;;
  "") ;;
  *) echo "unknown argument: $1" >&2; exit 1 ;;
esac

exclude="$common/info/exclude"
mkdir -p "$(dirname "$exclude")"
touch "$exclude"
add_exclude() { grep -qxF "$1" "$exclude" || echo "$1" >> "$exclude"; }

shopt -s nullglob
found=0
for dir in "$store"/verify-*/; do
  name=$(basename "$dir")
  agents="$top/.agents/skills/$name"
  claude="$top/.claude/skills/$name"
  for target in "$agents" "$claude"; do
    if [[ -e $target && ! -L $target ]]; then
      echo "refusing: $target exists and is not a link (a committed skill?)" >&2
      exit 1
    fi
  done
  add_exclude "/.agents/skills/$name"
  add_exclude "/.claude/skills/$name"
  mkdir -p "$top/.agents/skills" "$top/.claude/skills"
  ln -sfn "${dir%/}" "$agents"
  ln -sfn "../../.agents/skills/$name" "$claude"
  [[ -f $claude/SKILL.md ]] || echo "warning: $name has no SKILL.md yet" >&2
  echo "linked $name -> ${dir%/}"
  found=1
done
[[ $found == 1 ]] || echo "no verify-* skills in $store (create one with --init <app>)"
