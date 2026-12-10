import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupIntoSlides } from './homeProductSlides';

test('groups rails two at a time', () => {
  assert.deepEqual(groupIntoSlides(['a', 'b', 'c', 'd']), [['a', 'b'], ['c', 'd']]);
});

test('keeps a last slide with a single rail', () => {
  assert.deepEqual(groupIntoSlides(['a', 'b', 'c']), [['a', 'b'], ['c']]);
});

test('no rails means no slides', () => {
  assert.deepEqual(groupIntoSlides([]), []);
});
