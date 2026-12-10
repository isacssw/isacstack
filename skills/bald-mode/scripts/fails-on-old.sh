#!/usr/bin/env bash
# Prove a bug test fails on the old code: put the base version of the fixed files back, run the test, restore.
#
# Usage: fails-on-old.sh <base-ref> <file>... -- <test command...>
#   <file>     source files the fix changed (not the test files): each is put back to <base-ref>'s version.
#   <command>  the test to run, e.g. node --test tests/checks.test.ts
#
# Exit 0: the test fails on the old code and passes on the new (prints both). 1: it passes on the old code, so it
# doesn't prove the fix. 2: usage. 3: it fails on the new code too. The fixed files are always restored, even on
# Ctrl-C, from a copy taken first; nothing is staged or committed.
set -u
[ $# -ge 4 ] || { sed -n '2,/^set -u/p' "$0" | sed '$d; s/^# \{0,1\}//'; exit 2; }
base=$1; shift
files=()
while [ $# -gt 0 ] && [ "$1" != "--" ]; do files+=("$1"); shift; done
[ "${1:-}" = "--" ] && [ $# -ge 2 ] && [ ${#files[@]} -gt 0 ] || { echo "usage: fails-on-old.sh <base-ref> <file>... -- <test command...>" >&2; exit 2; }
shift
git rev-parse --verify --quiet "$base^{commit}" >/dev/null || { echo "error: no commit $base" >&2; exit 2; }

keep=$(mktemp -d)
restored=0
restore() {
	[ "$restored" = 1 ] && return
	for i in "${!files[@]}"; do
		if [ -e "$keep/$i" ]; then cp -p "$keep/$i" "${files[$i]}"; else rm -f "${files[$i]}"; fi
	done
	rm -rf "$keep"
	restored=1
}
trap restore EXIT
trap 'restore; exit 130' INT TERM

for i in "${!files[@]}"; do
	f=${files[$i]}
	[ -e "$f" ] && cp -p "$f" "$keep/$i"
	if git cat-file -e "$base:$f" 2>/dev/null; then git show "$base:$f" >"$f"; else rm -f "$f"; fi
done

echo "--- on $base's ${files[*]}"
if "$@"; then old=pass; else old=fail; fi
restore
trap - EXIT INT TERM
echo "--- on the working tree"
if "$@"; then new=pass; else new=fail; fi

echo "old code: $old · new code: $new"
[ "$new" = pass ] || exit 3
[ "$old" = fail ] || { echo "The test passes on the old code: it does not prove the fix." >&2; exit 1; }
exit 0
