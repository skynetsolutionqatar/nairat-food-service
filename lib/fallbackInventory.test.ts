import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyFallbacks, extractFallbacks, indexFieldValues } from './fallbackInventory';

test('extracts a field and its literal fallback with file and line', () => {
  const source = [
    'const a = 1;',
    "const title = content?.qualityTitle || 'Quality You Can Trust';",
  ].join('\n');
  assert.deepEqual(extractFallbacks(source, 'CompanyQuality.tsx'), [
    { file: 'CompanyQuality.tsx', line: 2, field: 'qualityTitle', literal: 'Quality You Can Trust' },
  ]);
});

test('supports ?? , double quotes, backticks and Arabic text', () => {
  const source = [
    'x(content?.a ?? "Double")',
    'x(content?.b || `Tick`)',
    "x(content?.cAr || 'الجودة')",
  ].join('\n');
  assert.deepEqual(
    extractFallbacks(source, 'f.tsx').map((item) => [item.field, item.literal]),
    [['a', 'Double'], ['b', 'Tick'], ['cAr', 'الجودة']],
  );
});

test('finds several fallbacks on one line and skips literals shorter than 3 characters', () => {
  const source = "const s = [content?.one || 'First text', content?.two || 'No', content?.three || 'Third text'];";
  assert.deepEqual(extractFallbacks(source, 'f.tsx').map((item) => item.field), ['one', 'three']);
});

test('keeps escaped quotes inside the literal', () => {
  const source = "x(content?.q || 'Qatar\\'s best')";
  assert.equal(extractFallbacks(source, 'f.tsx')[0].literal, "Qatar's best");
});

test('ignores plain boolean or numeric fallbacks', () => {
  assert.deepEqual(extractFallbacks('const a = props.flag || false; const b = x.y || 0;', 'f.tsx'), []);
});

test('indexes every non-empty string value by key, including nested ones', () => {
  const index = indexFieldValues([
    { _id: 'a', _type: 'page', title: 'Hello', hero: { subtitle: 'Sub' }, items: [{ label: 'One' }, { label: '' }] },
  ]);
  assert.deepEqual(index.get('title'), ['Hello']);
  assert.deepEqual(index.get('subtitle'), ['Sub']);
  assert.deepEqual(index.get('label'), ['One']);
  assert.equal(index.has('_id'), false);
});

test('classifies against Sanity values', () => {
  const index = indexFieldValues([{ _id: 'a', _type: 'page', same: 'Text A', other: 'Text B', blank: '  ' }]);
  const fallback = (field: string, literal: string) => ({ file: 'f.tsx', line: 1, field, literal });
  const results = classifyFallbacks(
    [
      fallback('same', 'Text A'),
      fallback('other', 'Different local text'),
      fallback('blank', 'Local text'),
      fallback('absent', 'Local text'),
    ],
    index,
  );
  assert.deepEqual(
    results.map((result) => result.status),
    ['same', 'differs', 'not-in-sanity', 'not-in-sanity'],
  );
});
