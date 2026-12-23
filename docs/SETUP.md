# Windows 11 setup

## Codex CLI

Install a current Node.js LTS release with npm from https://nodejs.org/ if npm is missing. Open PowerShell and run

```powershell
node --version
npm --version
npm install -g @openai/codex
codex --version
codex login
```

Follow the sign-in instructions. If PowerShell blocks npm.ps1 or codex.ps1, use `npm.cmd` or `codex.cmd` for the corresponding command. Reopen PowerShell after installing if the command is not found.

Extract the ZIP fully. In PowerShell, change to the extracted folder, for example

```powershell
Set-Location -LiteralPath 'D:\Study\Personal project\VISION'
.\START-VISION.cmd
```

Select 2 for a new noninteractive Codex research run. The launcher invokes `codex exec --skip-git-repo-check --sandbox workspace-write -` and supplies the brief through standard input. Codex needs its own login and available research tools. Select 3 to check CLI availability and optionally Agent Reach status. No existing desktop conversation is automatically resumed.

## Agent Reach

The included skill is copied from the supplied archive. The archive did not provide a portable Windows installation of the executable. See the upstream project for its current installation instructions

https://github.com/Panniantong/Agent-Reach

After installing on your machine, check

```powershell
agent-reach --help
agent-reach doctor --text
```

Use the upstream setup instructions for any required dependencies and platform logins. Do not copy browser profiles or cookies from the supplied archive. VISION can use the assistant's available public search tools without Agent Reach.

## Dashboard import

Import a JSON array of objects with these fields

```json
[
  {
    "name": "Example business",
    "niche": "Roofing",
    "city": "Dallas, TX, USA",
    "website": "https://example.com",
    "contact": "",
    "evidence": "Illustrative example only",
    "opportunity": "",
    "source": "",
    "checked": "",
    "status": "New"
  }
]
```

CSV headers use the same field names. Import merges new entries and skips matching website hosts or matching names and cities when no website is supplied. Export JSON for a portable backup. The dashboard does not automatically read the project data file because browsers restrict local file access.

## Troubleshooting

- If a launcher is blocked, open PowerShell in the folder and run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Vision.ps1`. This applies the execution policy to that process.
- If Codex is missing, check `Get-Command codex -All` and reopen the terminal.
- If research cannot browse, use the client's web-enabled interface or another research assistant and import its results.
- If microphone recognition fails, check browser permissions and use typed input. No microphone is needed for other features.
- If the dashboard loses records, import the last JSON backup. Browser storage is specific to the browser and may vary for local files.

Official Codex resources

https://developers.openai.com/codex/
https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex
