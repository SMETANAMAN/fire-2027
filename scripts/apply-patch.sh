#!/usr/bin/env bash
set -euo pipefail
if [ $# -ne 1 ]; then echo 'Usage: npm run patch:apply -- /absolute/path/FIRE-001.patch' >&2; exit 2; fi
patch="$1"
case "$patch" in /*) ;; *) patch="$(pwd)/$patch";; esac
[ -f "$patch" ] || { echo 'Patch does not exist.' >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain)" ]; then echo 'Working tree must be clean. Commit or stash your work first.' >&2; exit 1; fi
[ ! -d "$(git rev-parse --git-path rebase-apply)" ] || { echo 'Finish current git am/rebase first.' >&2; exit 1; }
[ "$(grep -c '^From [0-9a-f][0-9a-f]* Mon Sep 17 00:00:00 2001$' "$patch" || true)" = 1 ] || { echo 'Expected one Git format-patch commit.' >&2; exit 1; }
git apply --check --index "$patch"
if ! git am --no-3way "$patch"; then
  git am --abort || true
  echo 'Patch rejected; no changes published.' >&2
  exit 1
fi
echo 'Patch committed. Run npm test and npm run build before pushing.'
