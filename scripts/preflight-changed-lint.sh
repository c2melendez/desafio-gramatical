#!/usr/bin/env bash
# Early lint of changed source files; the full native M0 lint remains mandatory.
set -euo pipefail
base=$1
if ! git rev-parse --verify --quiet "$base^{commit}" >/dev/null; then
  echo "PRECHECK: missing base; lint full repository"
  bunx eslint . --rule 'prettier/prettier: off'
  exit
fi
# Changes to lint/dependency configuration can affect unchanged files.
if ! git diff --quiet "$base" HEAD -- eslint.config.js package.json bun.lock tsconfig.json scripts/preflight-changed-lint.sh; then
  echo "PRECHECK: configuration changed; lint full repository"
  bunx eslint . --rule 'prettier/prettier: off'
  exit
fi
# Avoid process substitution: git diff errors must not masquerade as an empty list.
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
git diff --name-only --diff-filter=ACMRT -z "$base" HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' > "$tmp"
mapfile -d '' -t files < "$tmp"
if (( ${#files[@]} == 0 )); then
  echo "PRECHECK: no changed lintable files; native M0 remains mandatory"
  exit 0
fi
printf 'PRECHECK: lint %s changed files\n' "${#files[@]}"
bunx eslint --rule 'prettier/prettier: off' -- "${files[@]}"
