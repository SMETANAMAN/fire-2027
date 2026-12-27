#!/usr/bin/env bash
set -euo pipefail
if [ $# -lt 1 ] || [ $# -gt 2 ]; then
  echo 'Usage: npm run patch:create -- /absolute/path/FIRE-001.patch [commit]' >&2; exit 2
fi
dest="$1"
commit="${2:-HEAD}"
cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain)" ]; then echo 'Commit changes before exporting a patch.' >&2; exit 1; fi
case "$dest" in /*) ;; *) echo 'Output must be an absolute path, outside the repo or in ignored patches/.' >&2; exit 2;; esac
[ ! -e "$dest" ] || { echo "File already exists: $dest" >&2; exit 1; }
[ "$(git rev-list --parents -n 1 "$commit" | wc -w | tr -d ' ')" = 2 ] || { echo 'Choose a single non-merge commit with one parent.' >&2; exit 1; }
git format-patch --stdout --binary --full-index -1 "$commit" > "$dest"
echo "Saved $dest"
