import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveQualityCertificates, resolveQualitySteps } from './homeQuality';

test('steps are empty when Sanity has none or only rows without a title', () => {
  assert.deepEqual(resolveQualitySteps(undefined), []);
  assert.deepEqual(resolveQualitySteps([null, { description: 'No title' }]), []);
});

test('steps keep Sanity content and fill missing Arabic', () => {
  assert.deepEqual(resolveQualitySteps([{ title: 'A', description: 'D' }]), [
    { title: 'A', titleAr: 'A', description: 'D', descriptionAr: 'D' },
  ]);
});

test('certificates drop blanks and are empty when none are left', () => {
  assert.deepEqual(resolveQualityCertificates([' HACCP ', '', null]), ['HACCP']);
  assert.deepEqual(resolveQualityCertificates([]), []);
  assert.deepEqual(resolveQualityCertificates(['  ', null]), []);
});
