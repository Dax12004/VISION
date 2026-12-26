# VISION interface redesign

Implemented locally on 26 December 2026 in the existing VISION application.

## Design sources

Read-only Google Stitch project: `7090918915111752906`.

- VISION Login: `node_17226443867554577643`
- VISION Dashboard — Inspired Redesign: `node_14830513487645892530`

Both screens' generated HTML was retrieved through Stitch MCP. Their screen metadata did not expose separate screenshot files. The HTML supplied the layout, indigo/slate palette, Geist/Metrophobic typography, SVG logo, spacing, rounded navigation, metrics, analytics, and table design. No Stitch projects or screens were modified.

The dashboard uses the specified Inspired Redesign's horizontal navigation. The existing navigation-collapse action remains available. Metrics and charts use saved records instead of Stitch's demo numbers. "Closed Rate" is labeled explicitly because the existing status model does not record won/lost conversions. Qualification uses the current Qualified status, not an invented score. Chart periods use added timestamps in IST; undated records remain undated.

## Local preview

From the repository root:

```powershell
node scripts/preview.cjs
```

- Dashboard: http://127.0.0.1:4173/
- Login layout: http://127.0.0.1:4173/login
- Existing sample route: http://127.0.0.1:4173/lead-demo.html

The preview binds only to loopback and serves dashboard assets; it never reads `data/leads.json`, uploads records, or exposes credential files. The local dashboard continues to use the browser's existing storage keys. The /login preview displays the same cloud authentication gate with an explicit missing-configuration message; it cannot authenticate without the configured cloud bundle. Production cloud setup remains in CLOUD_SETUP.md.

No public signup or self-service password-reset API was added. "Forgot Password?" opens the existing administrator-assisted reset instructions. Supabase's original persistent-session behavior is unchanged.

## Files and responsibilities

- `dashboard/index.html`: shared accessible dashboard/login shell and all original control IDs.
- `dashboard/style.css`: responsive shared tokens, light/dark themes, navigation, metrics, charts, tables, dialogs, login, and focus styles.
- `dashboard/ui.js`: presentation-only navigation, real metrics/charts, theme/density preferences, password visibility, reset instructions, and filter reset.
- `dashboard/app.js`: table presentation, filterable status chips, accessible actions, complete record profiles, readable editor labels, and a UI refresh hook. Persistence, import/export, research, cloud operations, and normalization retain the existing logic.
- `dashboard/lead-demo.html`: existing sample route with the same redesigned shell and original isolated demo behavior.
- `dashboard/build.cjs`: copies ui.js and local font assets with the existing cloud build.
- `dashboard/assets/fonts/`: locally hosted Geist, Geist Mono, Metrophobic Latin fonts and their Open Font Licenses; preserves the original strict Content Security Policy.
- `dashboard/package.json`: includes the build regression test in npm test; no dependencies added.
- `scripts/preview.cjs`: local-only static preview.
- `tests/dom-mock.cjs`: shared DOM mock correcting pre-existing missing browser APIs in the legacy suites.
- `tests/dashboard.test.cjs`, `tests/cloud-dashboard.test.cjs`: legacy test harness fixes.
- `tests/build.test.cjs`: validates configuration rejection, actual esbuild bundling in memory, copied UI assets, and authentication markup without generating deployment output.
- `tests/ui-browser.test.cjs`: isolated Chrome interaction/responsiveness checks.

The existing `data/leads.json` modification predates this redesign. Its bytes were verified unchanged against the original backup. No schema, RLS policy, Supabase adapter, agent instruction, credential, API key, or launcher change was made.

## Preserved feature inventory

The existing capabilities remain accessible in the shared interface. The following 26 groups provide an explicit regression inventory:

| # | Capability | Verification |
|---|---|---|
| 1 | Business Leads view | Browser navigation/CRUD |
| 2 | Candidates view | Browser navigation/CRUD |
| 3 | Job Search view | Browser navigation/CRUD |
| 4 | Niche/location/count inputs and validation | Browser and unit checks |
| 5 | Full research prompt generation | Browser clipboard content and unit checks |
| 6 | Voice input and fallback | Simulated browser speech engine; unavailable-engine branch |
| 7 | Copy prompt and clipboard fallback | Browser clipboard and denied-clipboard download |
| 8 | Save prompt | Browser download |
| 9 | Add record with confirmation | Browser form |
| 10 | All 29 fields and source links | Browser detail count, field inventory; URL safety unit check |
| 11 | Edit/cancel record | Browser form and saved details |
| 12 | Delete/cancel deletion | Browser confirmation branches |
| 13 | Inline status tracking | Browser persistence; cloud mock updates |
| 14 | Search | Browser results |
| 15 | Status selection/filter chips | Browser results |
| 16 | Country filter | Browser results |
| 17 | Category filter | Browser results |
| 18 | IST timestamps and added-date ranges | Browser date filters and unit checks |
| 19 | Newest/oldest sorting | Browser row ordering |
| 20 | JSON import/error handling | Browser valid and invalid files |
| 21 | CSV import | Browser and parser unit checks |
| 22 | Import deduplication/approval/category | Browser and cloud mock checks |
| 23 | Complete JSON export | Browser downloaded records and all-field inventory |
| 24 | CSV export and spreadsheet escaping | Browser downloaded headers and unit checks |
| 25 | Separate local lists, persistence, demo route, navigation | Browser reload/list separation; demo retains existing behavior |
| 26 | Approved Supabase auth, cloud CRUD/refresh, conflicts/failures, logout | Mock service contract tests and rendered login/refresh/logout; adapter and policies unchanged |

## Test results and reproduction

```powershell
cd dashboard
npm test
```

Passes all three suites: local dashboard, mocked cloud operations/access guards, and in-memory cloud build.

Browser testing uses Playwright installed outside the application, with the already installed Chrome. No application dependencies were added. For this session:

```powershell
$env:VISION_PLAYWRIGHT_MODULE = 'C:\Users\ADMIN\VISION-backups\browser-tools\node_modules\playwright'
$env:VISION_TEST_ARTIFACTS = 'C:\Users\ADMIN\VISION-backups\ui-test-artifacts'
node tests/ui-browser.test.cjs
```

The browser suite uses temporary profiles, synthetic records, and mock cloud/speech adapters. It does not touch the user's browser profile, lead file, or live Supabase records. It checks desktop (1375px), tablet (820px), mobile (390px), small mobile (320px), and login (1280px/390px). Table overflow stays inside its scroll container. Screenshots are saved to the artifact directory. Browser runtime errors and Content Security Policy violations are asserted absent. The local server sends the original hosted CSP header.

## Remaining verification limits

- Live Supabase sign-in, real database CRUD/RLS, and synchronization across real accounts/devices require the existing approved account and cloud configuration. No local environment files or Supabase environment values were present; none were invented.
- Physical microphone permission/recognition requires an interactive supported browser. Handler behavior and unavailable-engine fallback were tested.
- The reference fonts are bundled locally (Latin subset), with system-font fallbacks for other scripts. External font requests are unnecessary; the original Content Security Policy remains unchanged.
- No push, merge, deployment, database migration, or live-record operation was performed.

## Backups

- Complete pre-update backup: `C:\Users\ADMIN\VISION-backups\VISION-20261226-171115`
- Pre-redesign dashboard/tests: `C:\Users\ADMIN\VISION-backups\UI-before-20261226-172428`
