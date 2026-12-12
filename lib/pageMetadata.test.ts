import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withPageAddress } from './pageMetadata';

test('pairs an English page with its Arabic version, and the reverse', () => {
  const languages = { en: '/company', ar: '/ar/company', 'x-default': '/company' };
  assert.deepEqual(withPageAddress('/company', {}).alternates, { canonical: '/company', languages });
  assert.deepEqual(withPageAddress('/ar/company', {}).alternates, { canonical: '/ar/company', languages });
});

test('pairs the two home pages', () => {
  const languages = { en: '/', ar: '/ar', 'x-default': '/' };
  assert.deepEqual(withPageAddress('/ar', {}).alternates, { canonical: '/ar', languages });
});

test('copies the sharing text to Twitter and keeps the rest of the metadata', () => {
  const metadata = withPageAddress('/services', { title: 'T', openGraph: { title: 'Share', description: 'Text' } });
  assert.equal(metadata.title, 'T');
  assert.deepEqual(metadata.twitter, { card: 'summary_large_image', title: 'Share', description: 'Text' });
});

test('leaves the site-wide Twitter text when a page has no sharing text', () => {
  assert.equal('twitter' in withPageAddress('/', {}), false);
});
