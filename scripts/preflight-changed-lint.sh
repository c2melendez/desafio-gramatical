#!/usr/bin/env bash
# Early lint of changed source files; the full native M0 lint remains mandatory.
set -euo pipefail
base=${1:-}
mode=${2:-run}
[[ "$mode" == run || "$mode" == --plan ]] || exit 2
full_lint() {
  if [[ "$mode" == --plan ]]; then
    echo full
  else
    bunx eslint . --rule 'prettier/prettier: off'
  fi
}
# A valid but unrelated Git object is not the base of this checkout.
head=$(git rev-parse --verify --quiet HEAD) || { full_lint; exit; }
if [[ ! "$base" =~ ^[0-9a-f]{40}$ || "${GITHUB_SHA:-$head}" != "$head" ]] ||
   ! git rev-parse --verify --quiet "$base^{commit}" >/dev/null ||
   ! git merge-base --is-ancestor "$base" "$head" ||
   { [[ ${GITHUB_EVENT_NAME:-} == pull_request ]] && [[ $(git rev-parse --verify HEAD^1) != "$base" ]]; }; then
  full_lint
  exit
fi
# A deleted or renamed source may change imports or lint configuration of
# unchanged consumers. Preserve fail-closed early validation for these cases.
# Compare exact committed trees; no result caching or historical PASS.
# Runner, oracle, index and shared dependencies can affect unchanged consumers.
if ! git diff --quiet --no-renames "$base" HEAD -- scripts qa .github src/lib src/data src/test ':(glob)**/*oracle*' ':(glob)**/index.*' ||
   ! git diff --quiet --no-renames --diff-filter=D "$base" HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs'; then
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
if ! git diff --name-only --diff-filter=ACMRT -z "$base" HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' > "$tmp"; then
  full_lint
  exit
fi
mapfile -d '' -t files < "$tmp"
if (( ${#files[@]} == 0 )); then
  if [[ "$mode" == --plan ]]; then echo none; else echo "PRECHECK: no changed lintable files; native M0 remains mandatory"; fi
  exit 0
fi
if [[ "$mode" == --plan ]]; then echo changed; exit 0; fi
printf 'PRECHECK: lint %s changed files\n' "${#files[@]}"
bunx eslint --rule 'prettier/prettier: off' -- "${files[@]}"
