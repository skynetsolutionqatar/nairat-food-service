import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtPages, skipWithoutBuild as skip } from './builtPages';

const isArabic = (file: string) => file === 'ar.html' || file.startsWith('ar/');
const openingTag = (html: string) => html.match(/<html[^>]*>/)?.[0] ?? '';

test('Arabic pages are sent as Arabic, right-to-left', { skip }, () => {
  const pages = builtPages().filter(([file]) => isArabic(file));
  assert.ok(pages.length > 0);
  for (const [file, html] of pages) assert.match(openingTag(html), /lang="ar" dir="rtl"/, file);
});

test('English pages are sent as English, left-to-right', { skip }, () => {
  const pages = builtPages().filter(([file]) => !isArabic(file));
  assert.ok(pages.length > 0);
  for (const [file, html] of pages) assert.match(openingTag(html), /lang="en" dir="ltr"/, file);
});
