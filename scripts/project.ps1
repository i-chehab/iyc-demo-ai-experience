<#
  Quirell (IYC concept demo) - clone / update / install / check / build / test / preview (Windows PowerShell 5.1+ or PowerShell 7).

  Works from anywhere: inside the repository it acts on that checkout; outside it, it clones into
  .\iyc-demo-ai-experience (or -Dir) first.

  Usage:
    powershell -ExecutionPolicy Bypass -File project.ps1 [command ...]

  Commands (run in the order given; default: all):
    clone, update, install, check, build, test, preview, dev, shots, clean, all
    (same meaning as scripts/project.sh - see that file or the README)

  Parameters / environment:
    -RepoUrl  (default git@github.com:i-chehab/iyc-demo-ai-experience.git; HTTPS also works)
    -Branch   (default claude/peaceful-curie-c32yb5)
    -Dir      clone target when run outside the repo (default .\iyc-demo-ai-experience)
    -Port     preview port (default 4178)
    -BindHost preview host (default 127.0.0.1)

  Examples:
    .\project.ps1
    .\scripts\project.ps1 update build preview
#>
param(
  [Parameter(Position = 0, ValueFromRemainingArguments = $true)] [string[]] $Commands = @('all'),
  [string] $RepoUrl = $(if ($env:REPO_URL) { $env:REPO_URL } else { 'git@github.com:i-chehab/iyc-demo-ai-experience.git' }),
  [string] $Branch = $(if ($env:BRANCH) { $env:BRANCH } else { 'claude/peaceful-curie-c32yb5' }),
  [string] $Dir = $(if ($env:DIR) { $env:DIR } else { Join-Path (Get-Location) 'iyc-demo-ai-experience' }),
  [int] $Port = $(if ($env:PORT) { [int]$env:PORT } else { 4178 }),
  [string] $BindHost = $(if ($env:HOST) { $env:HOST } else { '127.0.0.1' })
)
$ErrorActionPreference = 'Stop'
$PkgName = 'iyc-demo-ai-experience'
$PnpmVersion = '10.28.0'

function Say($m) { Write-Host "`n> $m" -ForegroundColor Yellow }
function Die($m) { Write-Host "`nX $m" -ForegroundColor Red; exit 1 }
function Need($cmd, $hint) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { Die "'$cmd' is not installed. $hint" } }
function Run($exe, [string[]] $argv) {
  & $exe @argv
  if ($LASTEXITCODE -ne 0) { Die "$exe $($argv -join ' ') failed (exit $LASTEXITCODE)" }
}

function Find-Root {
  foreach ($d in @((Join-Path $PSScriptRoot '..'), (Get-Location).Path)) {
    $pj = Join-Path $d 'package.json'
    if ((Test-Path $pj) -and ((Get-Content $pj -Raw) -match "`"name`": `"$PkgName`"")) { return (Resolve-Path $d).Path }
  }
  return $null
}
$Root = Find-Root
if (-not $Root) { $Root = $Dir }

$script:Pnpm = $null
function Pn([string[]] $argv) {
  if (-not $script:Pnpm) {
    if (Get-Command pnpm -ErrorAction SilentlyContinue) { $script:Pnpm = @('pnpm') }
    elseif (Get-Command corepack -ErrorAction SilentlyContinue) { $script:Pnpm = @('corepack', 'pnpm') }
    else { $script:Pnpm = @('npx', '--yes', "pnpm@$PnpmVersion") }
  }
  Push-Location $Root
  try {
    $exe = $script:Pnpm[0]
    $pre = @()
    if ($script:Pnpm.Count -gt 1) { $pre = $script:Pnpm[1..($script:Pnpm.Count - 1)] }
    Run $exe ($pre + $argv)
  } finally { Pop-Location }
}

function Check-Node {
  Need node 'Install Node.js 20.9 or newer (22 LTS recommended): https://nodejs.org'
  $v = (node -p 'process.versions.node').Trim()
  $parts = $v.Split('.')
  if ([int]$parts[0] -lt 20 -or ([int]$parts[0] -eq 20 -and [int]$parts[1] -lt 9)) { Die "Node $v found; this project needs Node >= 20.9." }
  Write-Host "Node $v"
}
function Ensure-Repo { if (-not (Test-Path (Join-Path $Root '.git'))) { Die "No checkout at $Root. Run: project.ps1 clone" } }
function Ensure-Deps { if (-not (Test-Path (Join-Path $Root 'node_modules'))) { Cmd-Install } }
function Ensure-Build { if (-not (Test-Path (Join-Path $Root 'out\en\index.html'))) { Cmd-Build } }

function Cmd-Clone {
  Need git 'Install Git: https://git-scm.com'
  if (Test-Path (Join-Path $Root '.git')) { Say "Repository already at $Root - updating instead"; Cmd-Update; return }
  Say "Cloning $RepoUrl ($Branch) into $Root"
  Run git @('clone', '--branch', $Branch, $RepoUrl, $Root)
}

function Cmd-Update {
  Need git 'Install Git: https://git-scm.com'
  Ensure-Repo
  Push-Location $Root
  try {
    $dirty = git status --porcelain
    if ($dirty) { git status --short; Die 'You have local changes. Commit or stash them first (git stash), then run update again.' }
    Say "Fetching origin/$Branch"
    Run git @('fetch', 'origin', $Branch)
    git show-ref --verify --quiet "refs/heads/$Branch"
    if ($LASTEXITCODE -eq 0) { Run git @('checkout', $Branch) } else { Run git @('checkout', '-b', $Branch, '--track', "origin/$Branch") }
    git merge --ff-only "origin/$Branch"
    if ($LASTEXITCODE -ne 0) { Die "Your local $Branch has diverged from origin. Resolve it manually." }
    git log --oneline -1
  } finally { Pop-Location }
}

function Cmd-Install {
  Ensure-Repo
  Say 'Checking Node'; Check-Node
  Say 'Installing dependencies (pnpm install --frozen-lockfile)'
  Pn @('install', '--frozen-lockfile')
}

function Cmd-Check { Ensure-Deps; Say 'Lint'; Pn @('lint'); Say 'Typecheck'; Pn @('typecheck') }

function Cmd-Build {
  Ensure-Deps
  Say "Production build -> $Root\out"
  # package.json's build script uses POSIX env syntax; call Next directly on Windows.
  $env:NEXT_TELEMETRY_DISABLED = '1'
  Pn @('exec', 'next', 'build')
}

function Cmd-Test {
  Ensure-Deps; Ensure-Build
  Say "Making sure Playwright's Chromium is installed"
  Pn @('exec', 'playwright', 'install', 'chromium')
  Say 'Running tests (unit + desktop + mobile + no-WebGL)'
  $env:PORT = "$Port"
  Pn @('exec', 'playwright', 'test', '--trace', 'off')
}

function Cmd-Preview {
  Ensure-Deps; Ensure-Build
  Say "Preview: http://${BindHost}:$Port/en/  -  http://${BindHost}:$Port/ar/   (Ctrl+C to stop)"
  Push-Location $Root
  try { node scripts/serve.mjs --host $BindHost --port $Port } finally { Pop-Location }
}

function Cmd-Dev {
  Ensure-Deps
  Say 'Dev server: http://localhost:4178/en/  (Ctrl+C to stop)'
  $env:NEXT_TELEMETRY_DISABLED = '1'
  Pn @('exec', 'next', 'dev', '-p', '4178')
}

function Cmd-Shots {
  Ensure-Deps; Ensure-Build
  $env:SHOTS = '1'
  Pn @('exec', 'playwright', 'test', 'tests/screenshots-v2.spec.ts', '--project=shots', '--trace', 'off')
}

function Cmd-Clean {
  Ensure-Repo
  Say 'Removing .next, out, test-results'
  foreach ($p in '.next', 'out', 'test-results', 'playwright-report') {
    $t = Join-Path $Root $p
    if (Test-Path $t) { Remove-Item -Recurse -Force $t }
  }
}

function Cmd-All {
  if (Test-Path (Join-Path $Root '.git')) { Cmd-Update } else { Cmd-Clone }
  Cmd-Install; Cmd-Check; Cmd-Build; Cmd-Test
  Say "All done. Start the preview with:  $Root\scripts\project.ps1 preview"
}

foreach ($c in $Commands) {
  switch ($c) {
    'clone' { Cmd-Clone } 'update' { Cmd-Update } 'install' { Cmd-Install } 'check' { Cmd-Check }
    'build' { Cmd-Build } 'test' { Cmd-Test } 'preview' { Cmd-Preview } 'dev' { Cmd-Dev }
    'shots' { Cmd-Shots } 'clean' { Cmd-Clean } 'all' { Cmd-All }
    default { Get-Help $PSCommandPath; Die "Unknown command: $c" }
  }
}
