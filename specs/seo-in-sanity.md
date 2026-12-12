# Page titles and descriptions come from Sanity

**Goal:** an editor changes what search results and shared links show, without a developer.

- Every page document has `seoTitle`, `seoTitleAr`, `seoDescription`, `seoDescriptionAr` (required).
- The title is built as `<page name> | Nairat Food` (`نيرات للأغذية` in Arabic), see `lib/brand.ts`.
- `sanity/lib/seo.ts` turns a page address into its metadata; sharing text equals the search text.
- A missing field stops the page from building, so the last good page stays live.

**Test:** `lib/pageSeo.test.ts`.
