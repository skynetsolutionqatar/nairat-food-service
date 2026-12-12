import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

/** Reads the pages `pnpm build` pre-rendered: what search engines receive without running JavaScript. */
const BUILT_PAGES = '.next/server/app';
const skip = existsSync(BUILT_PAGES) ? false : 'run `pnpm build` first';

function openingTags(): Array<[string, string]> {
  return readdirSync(BUILT_PAGES, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html') && !file.startsWith('_'))
    .map((file): [string, string] => [file, readFileSync(`${BUILT_PAGES}/${file}`, 'utf8')])
    // A page that only redirects is answered with a 307; its HTML is never shown.
    .filter(([, html]) => !html.includes('NEXT_REDIRECT'))
    .map(([file, html]) => [file, html.match(/<html[^>]*>/)?.[0] ?? '']);
}

const isArabic = (file: string) => file === 'ar.html' || file.startsWith('ar/');

test('Arabic pages are sent as Arabic, right-to-left', { skip }, () => {
  const pages = openingTags().filter(([file]) => isArabic(file));
  assert.ok(pages.length > 0);
  for (const [file, tag] of pages) assert.match(tag, /lang="ar" dir="rtl"/, file);
});

test('English pages are sent as English, left-to-right', { skip }, () => {
  const pages = openingTags().filter(([file]) => !isArabic(file));
  assert.ok(pages.length > 0);
  for (const [file, tag] of pages) assert.match(tag, /lang="en" dir="ltr"/, file);
});
