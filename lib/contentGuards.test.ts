import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ContentFetchError,
  requireDocument,
  requireFields,
  requireItems,
} from '../sanity/lib/contentGuards';

test('requireDocument returns the document when present', () => {
  const document = { title: 'Home' };
  assert.equal(requireDocument('homePage', document), document);
});

test('requireDocument throws a ContentFetchError naming the document when it is missing', () => {
  for (const missing of [null, undefined]) {
    assert.throws(
      () => requireDocument('homePage', missing),
      (error: unknown) => error instanceof ContentFetchError && /homePage/.test(error.message),
    );
  }
});

test('requireItems returns the list when it has items', () => {
  const items = [{ name: 'Mango' }];
  assert.equal(requireItems('products', items), items);
});

test('requireItems throws for null, undefined and an empty list', () => {
  for (const empty of [null, undefined, []]) {
    assert.throws(
      () => requireItems('products', empty),
      (error: unknown) => error instanceof ContentFetchError && /products/.test(error.message),
    );
  }
});

test('requireFields passes when every named field has text, a number or a list', () => {
  const document = { title: 'Fresh', count: 0, items: [1] };
  assert.equal(requireFields('homePage', document, ['title', 'count', 'items']), document);
});

test('requireFields names every missing or blank field in one error', () => {
  const document = { title: '  ', subtitle: 'Daily', items: [] as number[] };
  assert.throws(
    () => requireFields('homePage', document, ['title', 'subtitle', 'items', 'cta']),
    (error: unknown) =>
      error instanceof ContentFetchError &&
      /homePage/.test(error.message) &&
      /title/.test(error.message) &&
      /items/.test(error.message) &&
      /cta/.test(error.message) &&
      !/subtitle/.test(error.message),
  );
});

test('requireItemFields passes when every item has the fields', async () => {
  const { requireItemFields } = await import('../sanity/lib/contentGuards');
  const items = [{ _id: 'a', name: 'Mango', image: {} }];
  assert.equal(requireItemFields('products', items, ['name', 'image']), items);
});

test('requireItemFields names the item and the missing fields', async () => {
  const { requireItemFields } = await import('../sanity/lib/contentGuards');
  const items = [
    { _id: 'good', name: 'Mango', image: {} },
    { _id: 'product-fruits-kiwi', name: 'Kiwi' },
  ];
  assert.throws(
    () => requireItemFields('products', items, ['name', 'image']),
    (error: unknown) =>
      error instanceof ContentFetchError && /product-fruits-kiwi/.test(error.message) && /image/.test(error.message),
  );
});
