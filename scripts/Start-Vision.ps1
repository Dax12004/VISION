param([switch]$DashboardOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
if ($DashboardOnly) { Start-Process (Join-Path $root 'dashboard\index.html'); exit }
Write-Host 'VISION - lead research'
Write-Host '1. Open dashboard'
Write-Host '2. Start Codex research'
Write-Host '3. Check Codex and Agent Reach'
$choice = Read-Host 'Choose 1, 2 or 3'
switch ($choice) {
 '1' { Start-Process (Join-Path $root 'dashboard\index.html') }
 '2' {
  if (-not (Get-Command codex -ErrorAction SilentlyContinue)) { throw 'Codex CLI is not on PATH. See docs/SETUP.md.' }
  $niche = Read-Host 'Niche'
  $location = Read-Host 'City, state and country'
  $countText = Read-Host 'Number of leads (default 10)'
  $count = 10
  if ($countText) { if (-not [int]::TryParse($countText, [ref]$count) -or $count -lt 1 -or $count -gt 100) { throw 'Enter a number from 1 to 100.' } }
  if (-not $niche.Trim() -or -not $location.Trim()) { throw 'Niche and location are required.' }
  $prompt = [IO.File]::ReadAllText((Join-Path $root 'scripts\prompt-template.txt')).Replace('{{NICHE}}',$niche).Replace('{{LOCATION}}',$location).Replace('{{COUNT}}',[string]$count)
  # Use stdin to preserve spaces and avoid shell argument quoting issues.
  $OutputEncoding = New-Object System.Text.UTF8Encoding($false)
  $prompt | & codex exec --skip-git-repo-check --sandbox workspace-write -
  if ($LASTEXITCODE -ne 0) { Write-Host 'Codex exited with an error. Check login and CLI output.' }
 }
 '3' {
  if (Get-Command codex -ErrorAction SilentlyContinue) { & codex --version } else { Write-Host 'Codex CLI not found.' }
  if (Get-Command agent-reach -ErrorAction SilentlyContinue) { & agent-reach doctor --text } else { Write-Host 'Agent Reach not found. It is optional. See docs/SETUP.md.' }
 }
 default { Write-Host 'No action selected.' }
}
