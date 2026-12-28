#!/usr/bin/env bash
# Exercise the actual planner and runner in an isolated git repository.
set -euo pipefail
script="$(cd "$(dirname "$0")" && pwd)/preflight-changed-lint.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
unset GITHUB_SHA GITHUB_EVENT_NAME
git init -q
git config user.name QA
git config user.email qa@example.invalid
printf 'base\n' > README.md
git add . && git commit -qm base
base=$(git rev-parse HEAD)
mkdir bin
cat > bin/bunx <<'MOCK'
#!/usr/bin/env bash
printf '%s\n' "$@" > "$QA_ARGS"
exit "${QA_LINT_EXIT:-0}"
MOCK
chmod +x bin/bunx
export PATH="$tmp/bin:$PATH" QA_ARGS="$tmp/args"
commit() { git add "$1"; git commit -qm change; }
plan() { bash "$script" "$1" --plan; }
printf 'base\r\n' > README.md
commit README.md
[[ $(plan "$base") == none ]]
bash "$script" "$base"
[[ ! -e "$QA_ARGS" ]]
base=$(git rev-parse HEAD)
printf 'const x = 1;\n' > 'file with spaces.ts'
commit 'file with spaces.ts'
[[ $(plan "$base") == changed ]]
bash "$script" "$base"
grep -Fx -- 'file with spaces.ts' "$QA_ARGS"
base=$(git rev-parse HEAD)
printf '{}\n' > .prettierrc
commit .prettierrc
[[ $(plan "$base") == full ]]
bash "$script" "$base"
grep -Fx -- '.' "$QA_ARGS"
[[ $(plan 0000000000000000000000000000000000000000) == full ]]
base=$(git rev-parse HEAD)
mkdir -p nested
printf '{}\n' > nested/tsconfig.test.json
commit nested/tsconfig.test.json
[[ $(plan "$base") == full ]]
base=$(git rev-parse HEAD)
git rm 'file with spaces.ts'
git commit -qm deletion
[[ $(plan "$base") == full ]]
bash "$script" "$base"
grep -Fx -- '.' "$QA_ARGS"
base=$(git rev-parse HEAD)
printf 'export const x = 1;\n' > old.mjs
commit old.mjs
base=$(git rev-parse HEAD)
git mv old.mjs renamed.mjs
git commit -qm rename
[[ $(plan "$base") == full ]]
base=$(git rev-parse HEAD)
printf 'export default [];\n' > eslint.config.mjs
commit eslint.config.mjs
[[ $(plan "$base") == full ]]
base=$(git rev-parse HEAD)
printf 'registry=https://registry.npmjs.org/\n' > nested/.npmrc
commit nested/.npmrc
[[ $(plan "$base") == full ]]
base=$(git rev-parse HEAD)
printf 'lock fixture\n' > nested/bun.lock
commit nested/bun.lock
[[ $(plan "$base") == full ]]
base=$(git rev-parse HEAD)
printf 'base\n' > README.md
commit README.md
[[ $(plan "$base") == none ]]
echo 'PASS preflight planning: docs, source, config, missing base and nested config'

base=$(git rev-parse HEAD)
printf 'contract change\n' >> README.md
commit README.md
[[ $(plan "$base") == full ]]
for input in PROMPT.md index.json source.pdf oracle.py; do
  base=$(git rev-parse HEAD)
  printf 'changed\n' > "$input"
  commit "$input"
  [[ $(plan "$base") == full ]]
  printf 'export const drift = true;\n' >> renamed.mjs
  commit renamed.mjs
  [[ $(plan "$base") == full ]]
done
echo 'PASS full preflight for substantive README, contract, index, source, oracle and mixed changes'

# STEM-10: exercise the same checkout and invocation used in CI.
mkdir -p scripts qa src/lib
for input in scripts/runner.mjs qa/oracle.js src/lib/shared.ts nested/index.ts; do
  base=$(git rev-parse HEAD)
  printf 'export const broken = true;\n' > "$input"
  commit "$input"
  [[ $(plan "$base") == full ]]
done
base=$(git rev-parse HEAD)
printf 'export const leaf = true;\n' > leaf.ts
commit leaf.ts
[[ $(GITHUB_SHA="$base" plan "$base") == full ]]
[[ $(GITHUB_EVENT_NAME=pull_request plan HEAD_INVALID) == full ]]
[[ $(GITHUB_EVENT_NAME=pull_request plan "$(git rev-parse HEAD~2)") == full ]]
[[ $(GITHUB_EVENT_NAME=pull_request GITHUB_SHA=$(git rev-parse HEAD) plan "$base") == changed ]]
for target in "$base" "$(git rev-parse HEAD~2)"; do
  status=0
  QA_LINT_EXIT=17 bash "$script" "$target" || status=$?
  [[ $status == 17 ]]
done
echo 'STEM-10: lineage, shared inputs and both lint failures verified'
