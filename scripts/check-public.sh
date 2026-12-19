#!/bin/sh
# Fails when any git-tracked file, file name, commit message or commit identity on the current branch contains a
# word from .personal-words: a local, git-ignored list the artist keeps (one word or phrase per line, matched without
# regard to case; blank lines and lines starting with # are ignored). Prints where each hit is, never the word.
# Without .personal-words it fails, except in CI (the CI variable is set), where it passes with a notice.
# A failing git call fails the check: it never passes silently.
set -eu

root=$(git rev-parse --show-toplevel) || exit 2
cd "$root"

if [ ! -f .personal-words ]; then
  if [ -n "${CI:-}" ]; then
    echo "check-public: no .personal-words file, nothing to check against (expected in CI)."
    exit 0
  fi
  echo "check-public: no .personal-words file. Create it (one personal word or phrase per line) before pushing." >&2
  exit 1
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trap 'exit 130' INT TERM
patterns="$tmp/patterns"
files="$tmp/files"
commits="$tmp/commits"
report="$tmp/report"

tr -d '\r' < .personal-words \
  | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e '/^#/d' -e '/^$/d' > "$patterns"

if [ ! -s "$patterns" ]; then
  echo "check-public: .personal-words has no words, nothing to check against."
  exit 0
fi

if ! git -c core.quotepath=off ls-files > "$files"; then
  echo "check-public: git ls-files failed." >&2
  exit 2
fi
if ! git log --format='%h' > "$commits"; then
  echo "check-public: git log failed." >&2
  exit 2
fi

matches() { grep -q -a -i -F -f "$patterns"; }

scan() {
  while IFS= read -r file; do
    if printf '%s\n' "$file" | matches; then echo "$file: file name"; fi
    [ -f "$file" ] || continue
    lines=$(grep -I -n -i -F -f "$patterns" -- "$file" | cut -d: -f1 || true)
    if [ -n "$lines" ]; then
      for line in $lines; do echo "$file:$line"; done
    elif matches < "$file"; then
      echo "$file: binary file"
    fi
  done < "$files"

  while IFS= read -r sha; do
    for field in 'author name:%an' 'author email:%ae' 'committer name:%cn' 'committer email:%ce' 'message:%B'; do
      if ! value=$(git log -1 --format="${field#*:}" "$sha"); then
        echo "check-public: git log failed for commit $sha." >&2
        exit 2
      fi
      if printf '%s\n' "$value" | matches; then echo "commit $sha: ${field%%:*}"; fi
    done
  done < "$commits"
}

scan > "$report"
if [ -s "$report" ]; then
  echo "check-public: personal words found:"
  cat "$report"
  exit 1
fi
echo "check-public: no personal words in tracked files, file names or commits."
