# Specification: Sanity as the Single Source of Content

## Goal

Every word, figure and image on the site comes from Sanity. No local copy of content ships in the
code. Publishing in Studio updates the live site within about a second through the revalidation
webhook.

This is Phase 0 of the client feedback round of 2 December 2026. Fixing facts such as "60 origin
countries" is only reliable once each fact lives in one place.

## Problem today

Content exists in up to five places: live Sanity, schema `initialValue`s, the local fallback objects
in `sanity/lib/data.ts`, default strings inside components (`content?.x || '...'`), and the files in
`data/`, `lib/config/` and `lib/i18n/`. Two further problems follow from it:

1. **Lists merge instead of replace.** `getProducts` and `getPartners` append every local item that
   Sanity does not have, so an item deleted in Studio reappears on the site.
2. **The cache is set in three places.** The page files (`revalidate = 60`), each query
   (`next.revalidate: 60`) and the Sanity CDN (`useCdn` in production). The webhook cannot make an
   edit live while these hold old content.

## Why a local fallback is not needed

With on-demand revalidation Next.js keeps serving the last good cached page when Sanity is
unreachable. The rule that makes this work: a failed Sanity fetch must **throw**. It must never be
caught and turned into an empty list, because an empty result would be cached.

Two cases the cache cannot cover, both accepted:

- A build while Sanity is down fails, and the previous deployment stays live.
- A page never opened since a deploy. Avoided by pre-rendering every page at build time.

## Decisions

- Interface strings (menu, buttons, form errors) in `lib/i18n/dictionaries` stay in code. Only page
  content moves to Sanity. Revisit if the client wants every string editable.
- The Sanity CDN is off for server fetches (`useCdn: false`). Image URLs stay on `cdn.sanity.io`.
- The page timer becomes a one-hour safety net, set in one shared constant.

## Steps

Each step is committed on its own. Step 1 changes no behaviour of the site.

### Step 1: Parity check (this commit series)

Prove Sanity holds everything the local seed would write, before anything local is removed.

- `scripts/seed-sanity.ts --dry-run --emit <file>` writes the documents it would create as JSON. No
  upload and no write happens in a dry run, so image and file fields are absent from the output.
- `lib/sanityParity.ts` (pure, unit tested) compares expected documents with the published
  documents from Sanity and returns findings.
- `scripts/verify-sanity-parity.ts` fetches the published documents, runs the comparison, prints a
  report and exits with code 1 if anything is missing.
- `package.json`: `verify:parity` runs both in order.

Comparison rules:

| Case | Finding | Fails the check |
|---|---|---|
| Expected document `_id` not published in Sanity | `missing-document` | yes |
| Expected text, number or boolean empty or absent in Sanity | `missing-field` | yes |
| Expected array item (matched by `_key`, else by index) absent in Sanity | `missing-field` | yes |
| Value differs from the seed | `differs` | no. Editors may have changed it on purpose, and Sanity wins. |
| Published document the seed does not know | `extra-document` | no |

Drafts (`drafts.*`) are ignored. Only published content reaches the live site.

Known limits of Step 1:

- Images and files are not compared (see above). A separate check counts image fields per document.
- Fallback text written directly inside components (`content?.x || 'text'`) and the objects in
  `sanity/lib/data.ts` are not seed output. Step 1b inventories them and compares them the same way.

Done when `pnpm verify:parity` reports zero failures against the production dataset, and the tests
for `lib/sanityParity.ts` pass.

### Step 1b: Inventory of fallbacks inside code

`pnpm inventory:fallbacks` scans `components/` and `app/` for `object.field || 'text'` (and `??`)
fallbacks and checks each field against the published documents. `lib/fallbackInventory.ts` holds
the logic (unit tested); `scripts/inventory-fallbacks.ts` prints the report. `--all` also lists
fallbacks whose text differs from Sanity (Sanity wins today).

Result on 2026-12-10, production dataset: 250 fallbacks. 226 match Sanity, 5 differ (Sanity wins),
19 have no Sanity field of that name. Of the 19, 16 are image URLs the data layer builds from Sanity
images (all 15 page images and every product, partner and service image exist in Sanity) and 3 are
email server settings in the contact route (to move to environment variables, not Sanity).

Limits: only literal fallbacks are found. Text written directly in JSX, text built in template
strings (for example the "20 Chillers" badge), `data/*`, `lib/config/*`, the dictionaries and the
`resolveX` helpers in `lib` need a manual pass in Step 4.

### Step 2: Failing tests for the new behaviour

A failed fetch throws. A Sanity list is used as is, with no merging. A required field that is empty
raises a clear error.

### Step 3: Refactor `sanity/lib/data.ts` (done)

Remove the fallbacks and list merging. One helper sets the tag and cache time. Replace `any` with
typed results. Split the file by page, aiming for 100 to 300 lines per file.

### Step 4: Delete local content (done, see PROGRESS.md for what remains)

Remove the content from `data/*`, `lib/config/company.ts`, component defaults, `resolveX` fallbacks
and schema `initialValue`s. Keep the TypeScript types.

### Step 5: Required fields in Studio

Mark must-have fields as required so an editor cannot publish a blank one.

### Step 6: Pre-render and cache

Pre-render all pages. Set the page timer to one hour in one constant. Set `useCdn: false`.

### Step 7: Revalidation webhook

One map from document type to tags in `lib/revalidationTags.ts` with a test that covers every
schema type. Use `revalidateTag(tag, { expire: 0 })`. Webhook set-up in the Sanity dashboard and
`SANITY_REVALIDATE_SECRET` in Vercel are done by the site owner.

### Step 8: Backup

`sanity dataset export` before large content changes and on a schedule. With no local copy,
Sanity holds the only copy of the content.

## Verification

- `pnpm test` and `pnpm lint` pass; `pnpm build` succeeds.
- Edit a word in Studio, publish, reload the live page: the change shows on the first reload.
- Delete a test item in Studio: it disappears from the site.
- Block Sanity (invalid project ID in a local run after a warm cache): pages still load.

## Operations

### Make a publish go live (one-time set-up, done by the site owner)

1. Generate a secret: `openssl rand -base64 32`.
2. Put it in Vercel: Project, Settings, Environment Variables, `SANITY_REVALIDATE_SECRET` for Production, then redeploy. Put the same value in `.env.local` for local checks.
3. Create the webhook at sanity.io/manage, project, API, Webhooks, Create webhook:

   | Field | Value |
   |---|---|
   | URL | `https://<domain>/api/revalidate` |
   | Dataset | `production` |
   | Trigger on | Create, Update, Delete |
   | Drafts | off |
   | Filter | empty |
   | Projection | `{_type, category}` |
   | HTTP method | POST |
   | Secret | the value from step 1 |

4. Test: edit a word in Studio, publish, reload the page. The new text shows on the first reload. In the webhook's Attempts log, the delivery returns 200 and lists the refreshed tags.

If the secret is empty the route answers 500 and nothing refreshes (content then updates only after the one-hour safety-net timer).

### Backups and restore

- `pnpm backup:sanity` exports documents, drafts and assets to `~/Desktop/nairat-backups/` and keeps the newest 14. Run it before large edits and weekly.
- Restore into an empty dataset: `npx sanity datasets import <archive> <dataset>`. Use a new dataset first and compare before replacing production.
