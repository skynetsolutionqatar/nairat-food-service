import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localizedHref } from './siteLinks';

test('English links keep the path as it is', () => {
  assert.equal(localizedHref('', '/'), '/');
  assert.equal(localizedHref('', '/company'), '/company');
});

test('Arabic links go under /ar, and the Arabic home page is /ar', () => {
  assert.equal(localizedHref('/ar', '/'), '/ar');
  assert.equal(localizedHref('/ar', '/products/fruits'), '/ar/products/fruits');
});

test('a dropdown heading without a page links nowhere', () => {
  assert.equal(localizedHref('', undefined), '#');
  assert.equal(localizedHref('/ar', undefined), '#');
});
