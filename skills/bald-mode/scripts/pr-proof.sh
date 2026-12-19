#!/usr/bin/env bash
# Put a PR's proof on GitHub: check the body, upload the media it references
# with `gh --attach`, then confirm GitHub renders every file inline.
#
# Usage: pr-proof.sh [--check] [--no-video <reason> | --no-media <reason>] [-R owner/repo] <pr> <body.md>
#   body.md lives in /tmp/<repo>-<run-id>/ and references media by path
#   relative to itself: ![before](./before.png)  ![after video](./after.mp4)
#   The body must hold, under "## Verification":
#     Proof head: `<sha>`          the PR's current head, on one line
#     an acceptance table          header cells Before and After, every row PASS, FAIL or INCONCLUSIVE
#     a run-history table          header cells HEAD and Tree, one row per run
#     a screenshot and a video     unless --no-video (needs a "No video:" line)
#                                  or --no-media (needs a "No media:" line)
#   It refuses a link to an evidence page off GitHub (a claude.ai Artifact,
#   a ChatGPT or Codex page): that page's content belongs in the body.
#   --check   run the body checks only; upload nothing.
#   GH        the gh binary to use (default: gh). Needs gh 2.99 or newer.
#
# A body whose media is already uploaded (github.com/user-attachments URLs)
# passes too, so a body read back from the PR can be checked again.
#
# Exit 0: the proof is on the PR and renders. 1: a body check failed, nothing
# was uploaded. 3: gh cannot upload; it writes pr-body.fallback.md and prints
# the files for Isac to drag in. 4: uploaded, but GitHub does not render it all.
set -u

gh=${GH:-gh}
check_only=0 waive="" repo_flag=()
while [ $# -gt 0 ]; do
	case "$1" in
	--check) check_only=1; shift ;;
	--no-video | --no-media)
		[ $# -ge 2 ] || { echo "error: $1 needs a reason" >&2; exit 2; }
		waive=${1#--no-}; shift 2 ;;
	-R) [ $# -ge 2 ] || { echo "error: -R needs owner/repo" >&2; exit 2; }; repo_flag=(-R "$2"); shift 2 ;;
	-h | --help) sed -n '2,/^set -u/p' "$0" | sed '$d; s/^# \{0,1\}//'; exit 0 ;;
	-*) echo "error: unknown option: $1" >&2; exit 2 ;;
	*) break ;;
	esac
done
[ $# -eq 2 ] || { echo "usage: pr-proof.sh [--check] [--no-video <reason> | --no-media <reason>] [-R owner/repo] <pr> <body.md>" >&2; exit 2; }
pr="$1" body="$2"
[ -f "$body" ] || { echo "error: no body file: $body" >&2; exit 2; }
body_dir=$(cd "$(dirname "$body")" && pwd -P)

fail=0
bad() { echo "FAIL: $*" >&2; fail=1; }

case "$body_dir" in
/tmp/* | /private/tmp/*) ;;
*) bad "body and media must live in /tmp/<repo>-<run-id>/, not $body_dir" ;;
esac

visible=$(perl -0pe 's/<!--.*?-->//gs' "$body")

prose=$(printf '%s\n' "$visible" | perl -0pe 's/^```.*?^```//gms; s/`[^`\n]*`//g')
targets=$(printf '%s\n' "$prose" | perl -nle 'while (/!\[[^\]]*\]\(\s*<?(.*?)>?(?:\s+"[^"]*")?\s*\)/g) { print $1 }')
html_local=$(printf '%s\n' "$prose" | perl -nle 'while (/<(?:img|video)\b[^>]*\bsrc="(?!https?:)([^"]*)"/g) { print $1 }')
[ -z "$html_local" ] || bad "local media in an HTML tag ($html_local); use ![alt](./file) so gh uploads it"

local_refs=() images=0 videos=0
while IFS= read -r t; do
	[ -n "$t" ] || continue
	case "$t" in
	https://github.com/user-attachments/*) images=$((images + 1)) ;;
	http://* | https://*) ;;
	*)
		local_refs+=("$t")
		f="$body_dir/${t#./}"
		[ -f "$f" ] || { bad "referenced file missing: $f"; continue; }
		case "$(cd "$(dirname "$f")" && pwd -P)" in /tmp/* | /private/tmp/*) ;; *) bad "media outside /tmp: $f" ;; esac
		shopt -s nocasematch
		case "$t" in
		*.png | *.jpg | *.jpeg | *.gif | *.webp) images=$((images + 1)) ;;
		*.mp4 | *.mov | *.webm) videos=$((videos + 1)) ;;
		*) bad "not an image or video: $t" ;;
		esac
		shopt -u nocasematch
		;;
	esac
done <<<"$targets"
videos=$((videos + $(printf '%s\n' "$visible" | grep -cE '^https://github\.com/user-attachments/assets/[^ ]+$')))

grep -q '^## Verification' <<<"$visible" || bad "no '## Verification' section"
case "$waive" in
media) grep -q '^No media:' <<<"$visible" || bad "--no-media given but the body has no 'No media:' line" ;;
video)
	grep -q '^No video:' <<<"$visible" || bad "--no-video given but the body has no 'No video:' line"
	[ "$images" -ge 1 ] || bad "no screenshot referenced as ![alt](./file.png)" ;;
*)
	[ "$images" -ge 1 ] || bad "no screenshot referenced as ![alt](./file.png)"
	[ "$videos" -ge 1 ] || bad "no video referenced as ![alt](./file.mp4); pass --no-video <reason> if none fits" ;;
esac
if grep -q '^Media: waiting on Isac' <<<"$visible"; then
	bad "body still says 'Media: waiting on Isac'; drop the line once the files are in"
fi

read -r has_acc has_runs < <(printf '%s\n' "$visible" | awk '
	function cell(h, name) { return h ~ ("\\|[ ]*" name "[ ]*\\|") }
	function flush() {
		if (in_t && rows > 0) {
			if (cell(hdr, "HEAD") && cell(hdr, "Tree")) runs = 1
			if (cell(hdr, "Before") && cell(hdr, "After") && verdict_rows == rows) acc = 1
		}
		in_t = 0
	}
	/^\|/ {
		if (!in_t) { in_t = 1; hdr = $0; rows = 0; verdict_rows = 0; next }
		if ($0 ~ /^\|[ :|-]+$/) next
		rows++
		if ($0 ~ /(^|[^A-Z])(PASS|FAIL|INCONCLUSIVE)([^A-Z]|$)/) verdict_rows++
		next
	}
	{ flush() }
	END { flush(); print acc + 0, runs + 0 }')
[ "$has_acc" = 1 ] || bad "no acceptance table: header cells Before and After, PASS, FAIL or INCONCLUSIVE in every row"
[ "$has_runs" = 1 ] || bad "no run-history table: header cells HEAD and Tree (which tree each run built), one row per run"

pr_state() {
	read -r head mergeable url < <("$gh" pr view "$pr" ${repo_flag[@]+"${repo_flag[@]}"} --json headRefOid,mergeable,url --jq '.headRefOid + " " + .mergeable + " " + .url' 2>/dev/null)
}
pr_state
[ -n "${url:-}" ] || { echo "error: cannot read PR $pr (outside its repo? pass -R owner/repo)" >&2; exit 2; }
# GitHub can take a minute to move a PR to a just-pushed head. Wait for it when the body names that head.
local_head=$(git rev-parse HEAD 2>/dev/null || true)
if [ -n "$local_head" ] && [ "$head" != "$local_head" ] && grep -qE "^Proof head: \`?${local_head:0:7}" <<<"$visible"; then
	for _ in $(seq 1 ${PR_PROOF_HEAD_WAIT:-18}); do
		sleep 5
		pr_state
		[ "$head" = "$local_head" ] && break
	done
	[ "$head" = "$local_head" ] || bad "GitHub still shows head ${head:0:7}, not your ${local_head:0:7}; push it, or rerun once the PR moves"
fi
[ "$mergeable" != CONFLICTING ] || bad "the PR conflicts with its base; bring the base in, rerun the checks and the proof at the new head"
head_lines=$(grep -E '^Proof head: ' <<<"$visible")
if [ "$(grep -c . <<<"$head_lines")" -ne 1 ] || ! grep -qE "^Proof head: \`?${head:0:7}" <<<"$head_lines"; then
	bad "need one line 'Proof head: \`${head:0:7}\`', the PR's head; rerun the proof at this head"
fi

off_github=$(grep -oE 'https?://(claude\.ai|[a-z0-9.-]*\.claude\.ai|chatgpt\.com|[a-z0-9.-]*\.openai\.com)/[^ )>]*' <<<"$prose" | sort -u)
[ -z "$off_github" ] || bad "evidence page off GitHub ($off_github); build its screenshots, video and tables in this body instead"

[ "$fail" -eq 0 ] || exit 1
echo "body checks: PASS ($images image(s), $videos video(s), head ${head:0:7})"
[ "$check_only" -eq 1 ] && exit 0

read -r major minor < <("$gh" --version | sed -nE '1s/^gh version ([0-9]+)\.([0-9]+).*/\1 \2/p')
if [ "${#local_refs[@]}" -gt 0 ] && { [ "${major:-0}" -lt 2 ] || { [ "${major:-0}" -eq 2 ] && [ "${minor:-0}" -lt 99 ]; }; }; then
	fallback="$body_dir/pr-body.fallback.md"
	BODY_DIR="$body_dir" perl -pe '
		s{!\[[^\]]*\]\(\s*<?(.*?)>?(?:\s+"[^"]*")?\s*\)}{ my $t = $1; $t =~ m{^https?:} ? $& : "`$ENV{BODY_DIR}/" . ($t =~ s{^\./}{}r) . "`" }ge;
		$_ .= "\nMedia: waiting on Isac to drag in the files named below.\n" if /^## Verification/;
	' "$body" >"$fallback"
	echo "gh ${major:-?}.${minor:-?} has no --attach (needs 2.99+; run: brew upgrade gh)." >&2
	echo "If gh still cannot upload, post $fallback with: gh pr edit $url --body-file $fallback" >&2
	echo "and hand Isac these files to drag into the PR description:" >&2
	for t in ${local_refs[@]+"${local_refs[@]}"}; do echo "  $body_dir/${t#./}" >&2; done
	echo "Once they are in, save the PR body to $body_dir, drop the 'Media: waiting' line, and run this script on it." >&2
	exit 3
fi

# gh rewrites a reference only when --attach names the file as the body writes it.
attach=()
for t in ${local_refs[@]+"${local_refs[@]}"}; do attach+=(--attach "$t"); done
err=$(cd "$body_dir" && "$gh" pr edit "$url" --body-file "$(basename "$body")" ${attach[@]+"${attach[@]}"} 2>&1 >/dev/null) || { echo "$err" >&2; exit 4; }

# gh writes an attached video as a plain link, [alt](url). GitHub shows a player only for the bare URL in a paragraph
# of its own, so rewrite each link-only line to that.
uploaded="$body_dir/pr-body.uploaded.md"
"$gh" pr view "$url" --json body --jq .body >"$uploaded"
players="$body_dir/pr-body.players.md"
perl -0pe 's{\n*^\[[^\]\n]*\]\((https://github\.com/user-attachments/assets/[^)\s]+)\)[ \t]*$\n*}{\n\n$1\n\n}mg' "$uploaded" >"$players"
if ! cmp -s "$uploaded" "$players"; then
	err=$("$gh" pr edit "$url" --body-file "$players" 2>&1 >/dev/null) || { echo "$err" >&2; exit 4; }
fi

api=$(printf '%s' "$url" | sed -E 's#https://github.com/([^/]+)/([^/]+)/pull/([0-9]+)#repos/\1/\2/pulls/\3#')
html=$("$gh" api "$api" -H 'Accept: application/vnd.github.html+json' --jq .body_html 2>/dev/null)
shown_img=$(grep -oE '<img [^>]*src="https://(private-user-images\.githubusercontent\.com|github\.com/user-attachments)' <<<"$html" | wc -l | tr -d ' ')
shown_vid=$(grep -oE '<video [^>]*src="https://' <<<"$html" | wc -l | tr -d ' ')
broken=$(perl -nle 'while (/<(?:img|video)\b[^>]*\bsrc="(?!https:)([^"]*)"/g) { print $1 }' <<<"$html")

if [ "$shown_img" -lt "$images" ] || [ "$shown_vid" -lt "$videos" ] || [ -n "$broken" ]; then
	echo "FAIL: GitHub renders $shown_img/$images image(s) and $shown_vid/$videos video(s)${broken:+; broken: $broken}" >&2
	exit 4
fi
echo "on GitHub: PASS ($shown_img image(s) and $shown_vid video player(s) render inline) $url"
