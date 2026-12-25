# VISION

A portable lead research workspace for Windows 11 and other systems with a browser and Codex CLI.

## Start on Windows

1. Extract the entire ZIP to a folder such as `D:\Study\Personal project\VISION`. Keep the hidden `.agents` folder.
2. Double-click `OPEN-DASHBOARD.cmd` to open the local dashboard. It works without installing packages.
3. For Codex research, install and sign in to Codex CLI as described in `docs/SETUP.md`, then double-click `START-VISION.cmd` and select 2. Enter the niche, location and lead count.
4. After research, import `data/leads.json` in the dashboard. You can also import CSV or add leads manually. The dashboard stores its working copy in your browser. Export JSON to back it up.

## Dashboard views

Use Business Leads, Candidates, or Job Search to maintain separate lists in your browser. VISION asks for confirmation before adding each item, including imports, and asks for the category for every imported business lead. The add form also asks for a country and category. Filter by country, category and added-date range; dates and times are displayed in India Standard Time. Existing records without a country or added date remain unassigned until edited; no historical date is invented. Imports without an added time receive the current import time. Export each view as a backup; browser data does not sync between devices. Adding research results requires an import or manual entry.

## Use in Codex desktop

Open this extracted VISION folder as the project. Ask: “Vision activate. Research 10 roofing businesses in Dallas, Texas, USA. Save results to data/leads.json with sources.” If the client does not discover project skills, explicitly ask it to read `.agents/skills/vision/SKILL.md` and follow it. Access to web research depends on the client and its permissions.

## Use with other assistants

Open `dashboard/index.html`, enter a niche and location, and copy or save the research prompt. Paste it into any assistant that has web access. Ask it for a JSON array, then import the file into the dashboard. Other assistants may require their own skill installation.

## Voice input

The dashboard includes optional browser speech recognition. Click Voice input and grant microphone access if prompted. Say “niche roofing”, “location Dallas Texas USA”, or “Vision start”. Review recognized text. Browser support and microphone permission vary. Some browsers send audio to an online speech service, and local file pages may not support recognition. Type the fields when unavailable. Voice does not launch Codex or send messages automatically.

## Included

- `dashboard/` local interface with editing, filtering, status tracking and JSON/CSV import and export.
- `.agents/skills/vision/` VISION research instructions.
- `.agents/skills/agent-reach/` supplied Agent Reach skill and references.
- `scripts/` Windows launcher and research prompt template.
- `data/leads.json` empty initial lead list.
- `docs/SETUP.md` installation and troubleshooting.

## Important limits

This package does not include Codex, Agent Reach executables, browser profiles, credentials or installed caches. The supplied Agent Reach ZIP contained machine-specific runtime files and browser data. Install or configure the tools on your own Windows machine if you need them. Research requires an assistant with working web access. The dashboard does not scrape websites or run a background agent. Browser storage is local to the browser and may be cleared by its settings.

## Checks

With Node.js installed, run `node tests/dashboard.test.cjs` from the VISION folder for the included JavaScript unit checks. The package has been syntax checked and these tests passed. Windows launcher execution, live Codex research and microphone recognition require testing on your machine.

## Optional cloud dashboard

The original Windows/local dashboard still works without packages and keeps its existing browser storage. For authenticated, cross-device storage, use the hosted build in `dashboard/`. Follow [Cloud setup](docs/CLOUD_SETUP.md) to configure Supabase, provision an approved account, and deploy on an appropriate Vercel plan. The cloud workspace does not automatically import existing local data or automatically save research results from chat; export and import each view after sign-in.
