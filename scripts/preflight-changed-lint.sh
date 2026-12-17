#!/usr/bin/env bash
# Early lint of changed source files; the full native M0 lint remains mandatory.
set -euo pipefail
base=$1
mode=${2:-run}
[[ "$mode" == run || "$mode" == --plan ]] || exit 2
full_lint() {
  if [[ "$mode" == --plan ]]; then
    echo full
  else
    bunx eslint . --rule 'prettier/prettier: off'
  fi
}
if ! git rev-parse --verify --quiet "$base^{commit}" >/dev/null; then
  full_lint
  exit
fi
# A deleted or renamed source may change imports or lint configuration of
# unchanged consumers. Preserve fail-closed early validation for these cases.
# Compare exact committed trees; no result caching or historical PASS.
if ! git diff --quiet --no-renames --diff-filter=D "$base" HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs'; then
  full_lint
  exit
fi
# Changes to lint/dependency configuration can affect unchanged files.
if ! git diff --quiet "$base" HEAD -- eslint.config.js eslint.config.mjs eslint.config.cjs eslint.config.ts eslint.config.mts eslint.config.cts .eslintignore .eslintrc .eslintrc.js .eslintrc.cjs .eslintrc.json .eslintrc.yml .eslintrc.yaml package.json bun.lock tsconfig.json bunfig.toml .prettierrc .prettierignore .npmrc scripts/preflight-changed-lint.sh .github/workflows/ci.yml ':(glob)**/tsconfig*.json' ':(glob)**/eslint.config.*' ':(glob)**/package.json' ':(glob)**/bun.lock' ':(glob)**/bun.lockb' ':(glob)**/bunfig.toml' ':(glob)**/.npmrc' ':(glob)**/.eslintignore' ':(glob)**/.eslintrc*' ':(glob)**/.prettier*' bun.lockb; then
  full_lint
  exit
fi
# Only a reviewed editorial delta may bypass early lint. Contracts and
# unknown inputs keep full coverage, including mixed source/data changes.
if ! git diff --quiet --no-renames "$base" HEAD -- . ':(exclude)*.ts' ':(exclude)*.tsx' ':(exclude)*.js' ':(exclude)*.jsx' ':(exclude)*.mjs' ':(exclude)*.cjs' ':(exclude)README.md' ||
   ! git diff --quiet --ignore-cr-at-eol "$base" HEAD -- README.md; then
  full_lint
  exit
fi
# Avoid process substitution: git diff errors must not masquerade as an empty list.
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
git diff --name-only --diff-filter=ACMRT -z "$base" HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' > "$tmp"
mapfile -d '' -t files < "$tmp"
if (( ${#files[@]} == 0 )); then
  if [[ "$mode" == --plan ]]; then echo none; else echo "PRECHECK: no changed lintable files; native M0 remains mandatory"; fi
  exit 0
fi
if [[ "$mode" == --plan ]]; then echo changed; exit 0; fi
printf 'PRECHECK: lint %s changed files\n' "${#files[@]}"
bunx eslint --rule 'prettier/prettier: off' -- "${files[@]}"
