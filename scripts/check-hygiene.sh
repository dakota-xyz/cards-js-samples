#!/usr/bin/env bash
set -euo pipefail

# Keeps this public repo free of what doesn't belong in it:
#   1. credentials: a filled-in .env, or an API key value in a tracked file;
#   2. internal references: ticket ids, and the card-data processor's name in prose.
#      The lockfile is exempt, because the SDK's own dependencies are listed there.

cd "$(dirname "$0")/.."
fail=0

tracked_env=$(git ls-files | grep -E '(^|/)\.env($|\.)' | grep -v '\.env\.example$' || true)
if [ -n "$tracked_env" ]; then
  echo "Tracked env files (only .env.example may be committed):"; echo "$tracked_env"; fail=1
fi

key_values=$(git ls-files -z | xargs -0 grep -nE '^\s*DAKOTA_API_KEY\s*=\s*\S' || true)
if [ -n "$key_values" ]; then
  echo "DAKOTA_API_KEY has a value in a tracked file:"; echo "$key_values"; fail=1
fi

internal=$(git ls-files -z -- . ':!pnpm-lock.yaml' ':!scripts/check-hygiene.sh' \
  | xargs -0 grep -niE 'lithic|\b(ENG|INC)-[0-9]+' || true)
if [ -n "$internal" ]; then
  echo "Internal references (processor name or ticket id):"; echo "$internal"; fail=1
fi

[ "$fail" -eq 0 ] && echo "check:hygiene OK"
exit "$fail"
