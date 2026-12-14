# Texas Pro Fleet · Site pages setup (v1)

Nine regular (non-CMS) pages, each one HTML embed plus the same page code. They share the header, footer, fonts and colors of the home page and the industry pages, link to each other, and send leads into the same **Leads** collection.

## 1. Create the pages

In Wix Studio, add a blank page for each row, set its URL slug exactly as shown, then:

1. Add an **HTML embed** (Embed code > Embed HTML), set its ID to `html1`, stretch it to full width, and paste the whole embed file into it (Code option).
2. Hide the Wix header and footer on the page (the embed has its own), same as the home page.
3. Open **Page code** and paste all of `page-code-site.js`. It's the same code on every page; it works out which page it's on from the URL.

| Page | URL slug | Embed file | SEO title | Indexing |
|---|---|---|---|---|
| Commercial Leasing | `/commercial-leasing` | `embeds/page-commercial-leasing.html` | Commercial Vehicle Leasing in Texas | Texas Pro Fleet | index |
| Fleet Strategy | `/fleet-strategy` | `embeds/page-fleet-strategy.html` | Fleet Strategy & Replacement Planning | Texas Pro Fleet | index |
| Reports | `/fleet-reports` | `embeds/page-fleet-reports.html` | Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet | index |
| About Us | `/about` | `embeds/page-about.html` | About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses | index |
| Contact | `/contact` | `embeds/page-contact.html` | Contact Texas Pro Fleet | Schedule a Fleet Strategy Call | index |
| Buying or Selling a Business | `/business-transitions` | `embeds/page-business-transitions.html` | Fleet Help When Buying or Selling a Business | Texas Pro Fleet | index |
| Privacy | `/privacy-policy` | `embeds/page-privacy-policy.html` | Privacy Policy | Texas Pro Fleet | index |
| Terms | `/terms` | `embeds/page-terms.html` | Terms of Use | Texas Pro Fleet | index |
| Page not found (404) | `/404` | `embeds/page-404.html` | Page not found | Texas Pro Fleet | noindex |

The **404 page**: in the Pages panel open the site's 404 / error page, add the `page-404.html` embed and the same page code. It sets `noindex` automatically.

Embed heights: set each embed tall enough to show the full page in the editor (as on the industry pages). If you'd rather it size itself, tell me and I'll add the auto-height handshake used on the report page.

## 2. Menus and footers

Already updated, nothing to do in Wix menus:

- **Home page (v44):** Reports in the header now opens `/fleet-reports`; "Buying or selling a business" in the mega menu and footer goes to `/business-transitions`; Contact goes to `/contact`; footer adds "Fleet Forecast & reports". Phone (713.715.4653) and email are now filled in, so the footer contact block and "Prefer to talk now?" show.
- **Industry pages (v3, all 17 files rebuilt):** header Reports goes to `/fleet-reports`, the hero "Get a free Fleet Forecast" button opens the forecast form on that page, the mobile menu and footer add Buying or Selling a Business, Fleet Forecast & reports and Contact, plus phone and email.
- **New pages:** header (Commercial Leasing, Fleet Strategy, Industries, Reports, About Us, highlighted on the current page), mobile menu with every page, a footer with Services, Company and all 16 industries, a "More from Texas Pro Fleet" row of 4 related pages, and breadcrumbs.

Re-paste: `homepage-embed.html` on the home page, `industries-embed.html` on the Industries list page and the 16 `industry-*.html` files on their item pages.

## 3. SEO and the sitemap

- **Sitemap:** Wix builds `sitemap.xml` automatically. Every published page above is in it once it's published and not set to hidden from search. Then submit `https://www.texasprofleet.com/sitemap.xml` in Google Search Console (Wix: Marketing & SEO > SEO > Connect to Google).
- **Keep out of search:** in Page settings > SEO, turn off "Let search engines index this page" for `/report`, `/report-builder` and `/my-fleet`. The 404 page does this itself.
- **What the page code sets on each page:** the title, meta description, Open Graph and Twitter preview tags, and structured data: Organization, WebPage, BreadcrumbList, plus Service (leasing, strategy, reports, business), FAQPage (every page with questions), ContactPage and AboutPage. Values are in `seo-pack.json`.
- **Why the native text matters:** search engines mostly don't read text inside an embed as part of your page. The page code covers titles, descriptions and the FAQ answers, but for the strongest ranking add a short native Wix text section to each page (below the embed, above nothing else), styled navy on ivory, with the H1 as a heading and the paragraph below. Copy for each is listed next. Also fill the same title and description in Page settings > SEO as a fallback.
- **Legal pages:** the Privacy Policy and Terms are drafts. Have your attorney review them and confirm the legal entity name (marked `[Texas Pro Fleet LLC]`) and mailing address before publishing.

## 4. Per-page SEO copy

### Commercial Leasing · `/commercial-leasing`
- **SEO title:** Commercial Vehicle Leasing in Texas | Texas Pro Fleet
- **Meta description:** Commercial vehicle leasing for Texas businesses: open- and closed-end leases built around your miles, any make or model through nine company-owned dealerships, and lease vs. buy compared side by side.
- **H1:** Commercial leasing, built around the miles you actually drive.
- **Native text block (optional, for search):** Open- and closed-end leases for trucks, vans and executive vehicles, sourced through nine company-owned dealerships and a nationwide network of dealer partners. One vehicle or an entire fleet, structured around how your business really uses it.

### Fleet Strategy · `/fleet-strategy`
- **SEO title:** Fleet Strategy & Replacement Planning | Texas Pro Fleet
- **Meta description:** Fleet strategy for Texas businesses: track every vehicle’s physical and financial health, get a clear keep, monitor, replace or add call, and time replacements before repairs and lost equity cost you.
- **H1:** Manage every vehicle like the asset it is.
- **Native text block (optional, for search):** A vehicle wears out on the road and on the balance sheet. We watch both, give every vehicle a clear next step, and time replacements so equity works for you instead of against you.

### Reports · `/fleet-reports`
- **SEO title:** Free Fleet Forecast & Fleet Strategy Report | Texas Pro Fleet
- **Meta description:** Request a complimentary Fleet Forecast: estimated equity, mileage and warranty exposure and three next steps for your vehicles. Explore a full interactive sample Fleet Evaluation & Strategy Report.
- **H1:** Know where your fleet stands before your next move.
- **Native text block (optional, for search):** Start with a complimentary Fleet Forecast: a 2–3 page snapshot of estimated equity, mileage and warranty exposure, and three prioritized next steps. When you’re ready, the full Fleet Evaluation & Strategy Report covers every vehicle in depth.

### About Us · `/about`
- **SEO title:** About Texas Pro Fleet | Fleet Leasing & Strategy for Texas Businesses
- **Meta description:** Texas Pro Fleet helps Texas businesses acquire, manage and replace vehicles with fleet pricing, commercial leasing and ongoing fleet strategy, backed by nine company-owned dealerships and 50+ years of experience.
- **H1:** Fleet strategy from people who know vehicles and finance.
- **Native text block (optional, for search):** We help growing Texas businesses acquire smarter, manage better and replace strategically. That means the right vehicle for the work, a structure that protects cash flow, and a plan for when each vehicle should go.

### Contact · `/contact`
- **SEO title:** Contact Texas Pro Fleet | Schedule a Fleet Strategy Call
- **Meta description:** Schedule a free strategy call with Texas Pro Fleet about commercial vehicle leasing, fleet replacement planning or buying and selling a business. Serving businesses across Texas.
- **H1:** Schedule a strategy call.
- **Native text block (optional, for search):** A short call, by phone, about your next vehicle decision. One vehicle or an entire fleet, no obligation.

### Buying or Selling a Business · `/business-transitions`
- **SEO title:** Fleet Help When Buying or Selling a Business | Texas Pro Fleet
- **Meta description:** Buying or selling a business in Texas? Get the fleet right before you sign: vehicle values against payoff, lease obligations, a documented fleet schedule and financing structured for how buyers value the business.
- **H1:** Your fleet is part of the deal.
- **Native text block (optional, for search):** Vehicles show up on both sides of a transaction: as assets, as debt, and as a cost that shapes earnings. Get them right before you sign.

### Privacy · `/privacy-policy`
- **SEO title:** Privacy Policy | Texas Pro Fleet
- **Meta description:** How Texas Pro Fleet collects, uses and protects information from website visitors, customers and portal users.
- **H1:** Privacy policy
- **Native text block (optional, for search):** Last updated: November 22, 2026

### Terms · `/terms`
- **SEO title:** Terms of Use | Texas Pro Fleet
- **Meta description:** Terms of use for the Texas Pro Fleet website, reports and My Fleet customer portal.
- **H1:** Terms of use
- **Native text block (optional, for search):** Last updated: November 22, 2026

## 5. How pages link to each other

- Every page links to every other page from the header, mobile menu and footer.
- Each page ends with 4 related-page cards chosen for it (e.g. Leasing → Strategy, Reports, Industries, Business).
- In-copy links: Leasing → sample report; Strategy → My Fleet and reports; Reports → sample report (opens full screen, same renderer as real customer reports); About → all 4 services; every hero → the free Fleet Forecast.
- A link to another page's section (e.g. `/fleet-reports#forecast`) arrives as `/fleet-reports?go=forecast`, and the page scrolls to it.

## 6. Leads

Both forms post the same message as the home page. The page code saves: form (`strategy_call` or `equity_forecast`), name, company, phone, email, vehicleCount, timing, changing (prefixed with the page name), preference, vehicle, mileage, annualMiles, payoff, page, utm, submittedAt.

## Rebuilding

`python3 build_pages.py` regenerates every embed, `page-code-site.js` and `seo-pack.json` from `content.py`. The sample report is copied from the home page file, so it always matches it.
