#!/usr/bin/env bash
# Quirell (IYC concept demo) — clone / update / install / check / build / test / preview.
#
# Works from anywhere:
#   - inside the repository: acts on that checkout
#   - outside it: clones into ./iyc-demo-ai-experience (or $DIR) first
#
# Usage:
#   scripts/project.sh [command ...]
#
# Commands (run in the order given; default: all):
#   clone     clone the repository if it isn't there yet, then check out $BRANCH
#   update    fetch origin, check out $BRANCH and fast-forward (refuses if you have local changes)
#   install   check Node, then pnpm install --frozen-lockfile
#   check     lint + typecheck
#   build     production static export to ./out
#   test      install Playwright Chromium if needed, then run all tests (builds first if ./out is missing)
#   preview   build if needed, then serve ./out on http://$HOST:$PORT (Ctrl+C to stop)
#   dev       Next.js dev server on port 4178
#   shots     regenerate docs/screenshots/commercial-v2
#   clean     remove .next, out, test-results
#   all       clone/update + install + check + build + test
#
# Environment variables:
#   REPO_URL  default git@github.com:i-chehab/iyc-demo-ai-experience.git (SSH)
#             HTTPS alternative: https://github.com/i-chehab/iyc-demo-ai-experience.git
#   BRANCH    default claude/peaceful-curie-c32yb5
#   DIR       clone target when run outside the repo (default ./iyc-demo-ai-experience)
#   PORT      preview port (default 4178)
#   HOST      preview host (default 127.0.0.1; use 0.0.0.0 to expose it)
#   WITH_DEPS set to 1 to install Chromium's system libraries too (Linux; may ask for sudo)
#
# Examples:
#   bash project.sh                       # clone + everything, then: bash project.sh preview
#   scripts/project.sh update build preview
#   BRANCH=main scripts/project.sh update
set -euo pipefail

REPO_URL="${REPO_URL:-git@github.com:i-chehab/iyc-demo-ai-experience.git}"
BRANCH="${BRANCH:-claude/peaceful-curie-c32yb5}"
PORT="${PORT:-4178}"
HOST="${HOST:-127.0.0.1}"
PKG_NAME="iyc-demo-ai-experience"
PNPM_VERSION="10.28.0"

say() { printf '\n\033[1;33m▸ %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ---------- locate the project ----------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
find_root() {
  local d
  for d in "$SCRIPT_DIR/.." "$PWD"; do
    if [ -f "$d/package.json" ] && grep -q "\"name\": \"$PKG_NAME\"" "$d/package.json" 2>/dev/null; then
      (cd "$d" && pwd)
      return 0
    fi
  done
  return 1
}
if ROOT="$(find_root)"; then
  IN_REPO=1
else
  IN_REPO=0
  ROOT="$(cd "$(dirname "${DIR:-./$PKG_NAME}")" 2>/dev/null && pwd)/$(basename "${DIR:-$PKG_NAME}")"
fi

need() { command -v "$1" >/dev/null 2>&1 || die "'$1' is not installed. $2"; }

# ---------- pnpm, without requiring a global install ----------
PNPM=()
resolve_pnpm() {
  [ ${#PNPM[@]} -gt 0 ] && return
  if command -v pnpm >/dev/null 2>&1; then
    PNPM=(pnpm)
  elif command -v corepack >/dev/null 2>&1; then
    PNPM=(corepack pnpm)
  else
    PNPM=(npx --yes "pnpm@$PNPM_VERSION")
  fi
}
pn() { resolve_pnpm; (cd "$ROOT" && "${PNPM[@]}" "$@"); }

check_node() {
  need node "Install Node.js 20.9 or newer (22 LTS recommended): https://nodejs.org"
  local v major minor
  v="$(node -p 'process.versions.node')"
  major="${v%%.*}"; minor="$(echo "$v" | cut -d. -f2)"
  if [ "$major" -lt 20 ] || { [ "$major" -eq 20 ] && [ "$minor" -lt 9 ]; }; then
    die "Node $v found; this project needs Node >= 20.9."
  fi
  echo "Node $v"
}

ensure_repo() { [ -d "$ROOT/.git" ] || die "No checkout at $ROOT. Run: $0 clone"; }

# ---------- commands ----------
cmd_clone() {
  need git "Install Git: https://git-scm.com"
  if [ -d "$ROOT/.git" ]; then
    say "Repository already at $ROOT — updating instead"
    cmd_update
    return
  fi
  say "Cloning $REPO_URL ($BRANCH) into $ROOT"
  if ! git clone --branch "$BRANCH" "$REPO_URL" "$ROOT"; then
    case "$REPO_URL" in
      git@* | ssh://*)
        die "SSH clone failed. Check your key with: ssh -T git@github.com
  (it should greet you by username). If you have no key yet:
    ssh-keygen -t ed25519 -C \"you@example.com\"
    cat ~/.ssh/id_ed25519.pub   # add it at https://github.com/settings/keys
  Or clone over HTTPS instead:
    REPO_URL=https://github.com/i-chehab/iyc-demo-ai-experience.git $0 clone" ;;
      *) die "Clone failed (check your GitHub access to this private repository)." ;;
    esac
  fi
  IN_REPO=1
}

cmd_update() {
  need git "Install Git: https://git-scm.com"
  ensure_repo
  cd "$ROOT"
  if [ -n "$(git status --porcelain)" ]; then
    git status --short
    die "You have local changes. Commit or stash them first (git stash), then run update again."
  fi
  say "Fetching origin/$BRANCH"
  git fetch origin "$BRANCH"
  if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
    git checkout "$BRANCH"
  else
    git checkout -b "$BRANCH" --track "origin/$BRANCH"
  fi
  git merge --ff-only "origin/$BRANCH" || die "Your local $BRANCH has diverged from origin. Resolve it manually (git log, git rebase)."
  git log --oneline -1
}

cmd_install() {
  ensure_repo
  say "Checking Node"
  check_node
  say "Installing dependencies (pnpm install --frozen-lockfile)"
  pn install --frozen-lockfile
}

ensure_deps() { [ -d "$ROOT/node_modules" ] || cmd_install; }

cmd_check() {
  ensure_deps
  say "Lint"
  pn lint
  say "Typecheck"
  pn typecheck
}

cmd_build() {
  ensure_deps
  say "Production build → $ROOT/out"
  pn build
  echo "Built: $(find "$ROOT/out" -name index.html | wc -l | tr -d ' ') HTML pages"
}

cmd_test() {
  ensure_deps
  [ -f "$ROOT/out/en/index.html" ] || cmd_build
  say "Making sure Playwright's Chromium is installed"
  if [ "${WITH_DEPS:-0}" = "1" ]; then
    pn exec playwright install --with-deps chromium
  else
    pn exec playwright install chromium
  fi
  say "Running tests (unit + desktop + mobile + no-WebGL)"
  PORT="$PORT" pn test
}

cmd_preview() {
  ensure_deps
  [ -f "$ROOT/out/en/index.html" ] || cmd_build
  say "Preview: http://$HOST:$PORT/en/  ·  http://$HOST:$PORT/ar/   (Ctrl+C to stop)"
  cd "$ROOT" && exec node scripts/serve.mjs --host "$HOST" --port "$PORT"
}

cmd_dev() {
  ensure_deps
  say "Dev server: http://localhost:4178/en/  (Ctrl+C to stop)"
  pn dev
}

cmd_shots() {
  ensure_deps
  [ -f "$ROOT/out/en/index.html" ] || cmd_build
  pn shots
}

cmd_clean() {
  ensure_repo
  say "Removing .next, out, test-results"
  rm -rf "$ROOT/.next" "$ROOT/out" "$ROOT/test-results" "$ROOT/playwright-report"
}

cmd_all() {
  if [ -d "$ROOT/.git" ]; then cmd_update; else cmd_clone; fi
  cmd_install
  cmd_check
  cmd_build
  cmd_test
  say "All done. Start the preview with:  $ROOT/scripts/project.sh preview"
}

usage() { sed -n '2,36p' "$0" | sed 's/^# \{0,1\}//'; }

[ $# -eq 0 ] && set -- all
for c in "$@"; do
  case "$c" in
    clone | update | install | check | build | test | preview | dev | shots | clean | all) "cmd_$c" ;;
    -h | --help | help) usage ;;
    *) usage; die "Unknown command: $c" ;;
  esac
done
