# Working notes for Claude (Texas Pro Fleet site)

Owner: Brandon Bain (Because Marketing), building for Luke Prentiss.

## Rules
- Make only the changes requested; don't regenerate or refactor unrelated files. Preserve existing design, data relationships and integrations.
- When code needs updating, hand back **complete, copy-paste-ready files**, never snippets to insert.
- Edit sources, then run `python3 build_all.py`. `docs/`, `wix-code/`, `industries/pages/`, `industries/industries-embed.html`, `pages/embeds/` and `pages/page-code-site.js` are generated.
- Test changed behaviour (Playwright at 390 and 360 px wide plus desktop), and flag security or database-integrity risks.
- Keep explanations short.

## How it fits together
- Each page is one self-contained HTML embed (iframe `#html1`) talking to Wix page code by `postMessage` (`lp-lead`, `lp-nav`, `lp-intake`, `ind-nav`, `ind-hello`, `ind-data`, `site-hello`, `site-go`…). A link to `/path?go=section` scrolls the target page to that section.
- Header/mega menu/footer on sub-pages come from the home page via `pages/navkit.py`; industries embeds use it too. Change the home header and rebuild.
- Brand: navy #142735, ivory #F7F5EF, sand #EFEBE1, amber #B8873B, amber-2 #D6AD68, amber-deep #8E6626, stone #E3DDD0. Font Archivo.
- Wix builds each dynamic Industries page URL from the item's title; the `slug` field in the Industries collection must match it (`items.json`).
- "Begin your report": home modal → `lp-intake` → `backend/reportIntake.web.js` → draft FleetReport + CRM account + Leads row. Never published until Luke reviews it.
- Fleet data/CRM: `backend/fleetCore.js`, `fleetReports.web.js`, `portal.web.js`.

## Open items
- Legal pages are drafts with `[Texas Pro Fleet LLC]` placeholders; need attorney review and real entity name/address.
- Partner strip ("Businesses We Trust") has placeholders; needs real partner names, logos, links.
- Set /report, /report-builder and /my-fleet to noindex.
