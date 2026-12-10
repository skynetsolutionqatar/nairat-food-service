import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitLatinRuns } from './splitLatinRuns';

test('isolates a Latin phrase inside Arabic text, leaving parentheses outside', () => {
  assert.deepEqual(splitLatinRuns('الدستور الغذائي (Codex Alimentarius).'), [
    { text: 'الدستور الغذائي (', latin: false },
    { text: 'Codex Alimentarius', latin: true },
    { text: ').', latin: false },
  ]);
});

test('returns a single non-Latin segment for pure Arabic', () => {
  assert.deepEqual(splitLatinRuns('نص عربي'), [{ text: 'نص عربي', latin: false }]);
});

test('keeps digits, commas and dots inside one Latin run', () => {
  assert.deepEqual(splitLatinRuns('عنوان: Street 37, Industrial Area, Doha'), [
    { text: 'عنوان: ', latin: false },
    { text: 'Street 37, Industrial Area, Doha', latin: true },
  ]);
});

test('returns no segments for empty text', () => {
  assert.deepEqual(splitLatinRuns(''), []);
});
