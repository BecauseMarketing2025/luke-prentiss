# Industry pages: setup in Wix Studio (about 10 minutes)

Already done on the site (Luke Prentiss):
- CMS collection **Industries** with 16 items (content, images, FAQs). Anyone can read it; only admins can edit.
- 32 industry photos uploaded to Media Manager.

## 1. Add the two dynamic pages
1. In the Wix Studio editor, open **CMS** (left bar) → **Industries** → **More actions (⋯)** → **Add dynamic page** → choose **List page**, then do the same and choose **Item page**.
2. Item page URL: open the page's settings → **URL** → set it to `/industries/{slug}` (pick the **URL slug** field, not the name).
3. List page URL: `/industries`.
4. If an older static page already uses `/industries`, `/industries/roofing-construction` or `/industries/hvac-plumbing-electrical`, delete it (or change its URL) first so the dynamic pages can use those addresses.

## 2. Put the embed on each page
On **both** pages:
1. Delete the placeholder elements Wix added to the page.
2. Add **Embed code → Embed HTML** (the same element as the home page), set its ID to **html1**, paste the whole `industries-embed.html`, and stretch it full width and full height like the home page.
3. Open the page's code panel and paste `page-code-industries.js` (the same code on both pages).

## 3. Publish
Edit any industry in **CMS → Industries**. List fields use one line per item, written as `Title | text`.
