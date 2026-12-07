#!/usr/bin/env bash
# Exercise the actual planner and runner in an isolated git repository.
set -euo pipefail
script="$(cd "$(dirname "$0")" && pwd)/preflight-changed-lint.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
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
MOCK
chmod +x bin/bunx
export PATH="$tmp/bin:$PATH" QA_ARGS="$tmp/args"
commit() { git add "$1"; git commit -qm change; }
plan() { bash "$script" "$1" --plan; }
printf 'docs\n' >> README.md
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
echo 'PASS preflight planning: docs, source, config, missing base and nested config'
