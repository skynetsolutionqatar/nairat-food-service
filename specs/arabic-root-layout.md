# Arabic pages are served as Arabic

**Goal:** the server's HTML for `/ar/**` says `lang="ar" dir="rtl"`, with no URL changes and pages still static.

**Design:** two root layouts, `app/(english)/layout.tsx` and `app/ar/layout.tsx`, both rendering
`components/document/SiteDocument.tsx`. The locale is passed down from the layout, not read from the URL.

- Unknown English addresses use `app/global-not-found.tsx` (`experimental.globalNotFound`).
- Unknown Arabic addresses are caught by `app/ar/[...unmatched]`, so they stay in the Arabic document.
- Switching language loads a new document (full page load).

**Test:** `lib/serverLanguage.test.ts` reads the pre-rendered HTML; run `pnpm build` before `pnpm test`.
