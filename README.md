# Texas Pro Fleet · website source

Source for **TexasProFleet.com** (Luke Prentiss, D&M Leasing), built as HTML embeds inside a Wix Studio site, plus the Velo code behind them.

## What's here

| Folder / file | What it is |
|---|---|
| `homepage-embed.html` | Home page (scroll story, reports strip, "Begin your report" intake, partner strip, forms) |
| `industries/` | Industries list + item embeds. Edit `industries.src.html`, `items.json`, `content.py`, then build |
| `pages/` | The 9 site pages (Commercial Leasing, Fleet Strategy, Fleet Reports, About, Contact, Business Transitions, Privacy, Terms, 404). Edit `content.py` / `build_pages.py` / `navkit.py` |
| `portal-embed.html`, `report-builder-embed.html`, `report-page-embed.html` | Customer portal, the report builder Luke uses, and the shared report page |
| `backend/`, `pagecode/` | Velo code (`reportIntake.web.js` receives "Begin your report" submissions) |
| `docs/` | **Generated.** Every embed under its final name. GitHub Pages can serve this folder |
| `wix-code/` | **Generated.** Every Velo file, named for where it goes in the Wix editor |

## Build

```
python3 build_all.py
```

Rebuilds the industry and page embeds from their sources and refreshes `docs/` and `wix-code/`. Never hand-edit generated files.

## Getting changes onto the site

- **Paste:** copy a file from `docs/` into the matching Wix HTML embed, and Velo files from `wix-code/` into the Code panel.
- **Hosted (no pasting):** turn on GitHub Pages (Settings → Pages → branch `main`, folder `/docs`). Each Wix embed can then use "Website address" pointing at its file, e.g. `https://becausemarketing2025.github.io/luke-prentiss/home.html`. After that, a push updates the live site within a few minutes.

## Embed map

| Wix page | Embed file |
|---|---|
| Home | `docs/home.html` |
| Industries (List) | `docs/industries-list.html` |
| Industries (Item, dynamic) | `docs/industries-item.html` |
| Commercial Leasing, Fleet Strategy, Fleet Reports, About, Contact, Business Transitions, Privacy, Terms, 404 | `docs/page-*.html` |
| Customer portal / Report builder / Shared report | `docs/portal.html`, `docs/report-builder.html`, `docs/report.html` |

## Data
The site uses several Wix CMS collections (Industries, Leads, FleetReports, Accounts, AccountActivity, PortalUsers, VehicleLibrary, MileageLog, WarrantyTerms, ReportQuestions). The collections and their data live in Wix and are not in this repo; see `CLAUDE.md` for what uses each. Back them up from the Wix CMS (export to CSV) before big changes.
