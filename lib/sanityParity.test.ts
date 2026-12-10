import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareDocuments, hasFailures, type ParityDocument } from './sanityParity';

const expectedProduct: ParityDocument = {
  _id: 'product-fruits-mango',
  _type: 'product',
  name: 'Mango',
  nameAr: 'مانجو',
  order: 3,
  featured: false,
};

test('identical documents produce no findings', () => {
  const findings = compareDocuments([expectedProduct], [{ ...expectedProduct }]);
  assert.deepEqual(findings, []);
  assert.equal(hasFailures(findings), false);
});

test('a document missing in Sanity is a failure', () => {
  const findings = compareDocuments([expectedProduct], []);
  assert.deepEqual(findings, [
    { kind: 'missing-document', documentId: expectedProduct._id, path: '' },
  ]);
  assert.equal(hasFailures(findings), true);
});

test('empty or absent text in Sanity is a missing field', () => {
  const actual = { ...expectedProduct, name: '   ', nameAr: undefined };
  const findings = compareDocuments([expectedProduct], [actual as ParityDocument]);
  assert.deepEqual(
    findings.map((finding) => [finding.kind, finding.path]),
    [
      ['missing-field', 'name'],
      ['missing-field', 'nameAr'],
    ],
  );
  assert.equal(hasFailures(findings), true);
});

test('zero and false are real values, not missing', () => {
  const expected = { ...expectedProduct, order: 0, featured: false };
  const findings = compareDocuments([expected], [{ ...expected }]);
  assert.deepEqual(findings, []);
});

test('a changed value is reported but does not fail the check', () => {
  const actual = { ...expectedProduct, name: 'Alphonso Mango' };
  const findings = compareDocuments([expectedProduct], [actual]);
  assert.deepEqual(findings, [
    { kind: 'differs', documentId: expectedProduct._id, path: 'name' },
  ]);
  assert.equal(hasFailures(findings), false);
});

test('published documents the seed does not know are informational', () => {
  const extra: ParityDocument = { _id: 'product-fruits-lychee', _type: 'product', name: 'Lychee' };
  const findings = compareDocuments([expectedProduct], [{ ...expectedProduct }, extra]);
  assert.deepEqual(findings, [
    { kind: 'extra-document', documentId: extra._id, path: '' },
  ]);
  assert.equal(hasFailures(findings), false);
});

test('array items are matched by _key, so reordering is not a failure', () => {
  const expected: ParityDocument = {
    _id: 'qualityPage-singleton',
    _type: 'qualityPage',
    sourcingMetrics: [
      { _key: 'a', value: '60', label: 'Origins' },
      { _key: 'b', value: '1,200+', label: 'Lines' },
    ],
  };
  const actual: ParityDocument = {
    ...expected,
    sourcingMetrics: [
      { _key: 'b', value: '1,200+', label: 'Lines' },
      { _key: 'a', value: '60', label: 'Origins' },
    ],
  };
  assert.deepEqual(compareDocuments([expected], [actual]), []);
});

test('an array item missing in Sanity names its key in the path', () => {
  const expected: ParityDocument = {
    _id: 'qualityPage-singleton',
    _type: 'qualityPage',
    sourcingMetrics: [
      { _key: 'a', value: '60' },
      { _key: 'b', value: '1,200+' },
    ],
  };
  const actual: ParityDocument = { ...expected, sourcingMetrics: [{ _key: 'a', value: '60' }] };
  const findings = compareDocuments([expected], [actual]);
  assert.deepEqual(findings, [
    { kind: 'missing-field', documentId: expected._id, path: 'sourcingMetrics[b]' },
  ]);
});

test('arrays without keys are matched by position', () => {
  const expected: ParityDocument = { _id: 'x', _type: 'x', tags: ['one', 'two'] };
  const actual: ParityDocument = { _id: 'x', _type: 'x', tags: ['one'] };
  const findings = compareDocuments([expected], [actual]);
  assert.deepEqual(findings, [{ kind: 'missing-field', documentId: 'x', path: 'tags[1]' }]);
});

test('nested objects are compared field by field', () => {
  const expected: ParityDocument = {
    _id: 'x',
    _type: 'x',
    hero: { title: 'Fresh', subtitle: 'Daily' },
  };
  const actual: ParityDocument = { _id: 'x', _type: 'x', hero: { title: 'Fresh' } };
  const findings = compareDocuments([expected], [actual]);
  assert.deepEqual(findings, [{ kind: 'missing-field', documentId: 'x', path: 'hero.subtitle' }]);
});

test('empty expected values are ignored: nothing to be missing', () => {
  const expected: ParityDocument = { _id: 'x', _type: 'x', note: '', list: [] };
  assert.deepEqual(compareDocuments([expected], [{ _id: 'x', _type: 'x' }]), []);
});

test('metadata keys starting with an underscore are not compared', () => {
  const expected: ParityDocument = { _id: 'x', _type: 'x', _createdAt: 'a', title: 'T' };
  const actual: ParityDocument = { _id: 'x', _type: 'x', _createdAt: 'b', title: 'T' };
  assert.deepEqual(compareDocuments([expected], [actual]), []);
});

test('draft documents are ignored; only published content counts', () => {
  const draft: ParityDocument = { ...expectedProduct, _id: `drafts.${expectedProduct._id}` };
  const findings = compareDocuments([expectedProduct], [draft]);
  assert.deepEqual(findings, [
    { kind: 'missing-document', documentId: expectedProduct._id, path: '' },
  ]);
});

test('BUG-duplicate-singleton: a second published document of a singleton type fails', () => {
  const singleton: ParityDocument = { _id: 'companyProfile-singleton', _type: 'companyProfile', name: 'N' };
  const stray: ParityDocument = { _id: '6b56656d-1377', _type: 'companyProfile', name: 'N' };
  const findings = compareDocuments([singleton], [{ ...singleton }, stray]);
  assert.deepEqual(findings, [
    { kind: 'duplicate-document', documentId: stray._id, path: '' },
  ]);
  assert.equal(hasFailures(findings), true);
});

test('extra documents of a non-singleton type stay informational', () => {
  const product: ParityDocument = { _id: 'product-a', _type: 'product', name: 'A' };
  const extra: ParityDocument = { _id: 'product-b', _type: 'product', name: 'B' };
  const findings = compareDocuments([product], [{ ...product }, extra]);
  assert.deepEqual(findings, [{ kind: 'extra-document', documentId: 'product-b', path: '' }]);
});
