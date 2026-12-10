import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveHomeServiceCards } from './homeServiceCards';

const IMAGE = 'https://cdn/x.webp';

test('returns no cards when Sanity returns nothing', () => {
  assert.deepEqual(resolveHomeServiceCards(undefined), []);
  assert.deepEqual(resolveHomeServiceCards([]), []);
});

test('skips rows without a title or an image', () => {
  assert.deepEqual(
    resolveHomeServiceCards([{ description: 'No title', imageUrl: IMAGE }, { title: 'No image' }, null]),
    [],
  );
});

test('keeps Sanity content and image URLs', () => {
  const [card] = resolveHomeServiceCards([
    { title: 'A', titleAr: 'أ', description: 'D', descriptionAr: 'د', imageUrl: IMAGE },
  ]);
  assert.deepEqual(card, { title: 'A', titleAr: 'أ', description: 'D', descriptionAr: 'د', imageUrl: IMAGE });
});

test('fills missing Arabic text from the English text', () => {
  const [card] = resolveHomeServiceCards([{ title: 'A', description: 'D', imageUrl: IMAGE }]);
  assert.equal(card.titleAr, 'A');
  assert.equal(card.descriptionAr, 'D');
});
