import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { urlForImage } from '../sanity/lib/image';
import { compressedImageUrl } from './compressedImageUrl';
import { readFileSync } from 'node:fs';
import { PageBanner } from '../components/ui/PageBanner';

const original = 'https://cdn.sanity.io/images/project/production/abc-6000x4000.jpg';

test('an image reference is asked for at a limited width, never the full original', () => {
  const url = urlForImage({ asset: { _ref: 'image-abc123-6000x4000-jpg' } });
  assert.match(url, /[?&]w=2000(&|$)/);
  assert.match(url, /[?&]auto=format(&|$)/);
});

test('an already-resolved Sanity address is also limited in width', () => {
  assert.match(urlForImage(original), /[?&]w=2000(&|$)/);
});

test('an address that already carries size options is left alone', () => {
  const sized = `${original}?w=800`;
  assert.equal(urlForImage(sized), sized);
  assert.equal(compressedImageUrl(sized, 1920), sized);
});

test('local images are left alone', () => {
  assert.equal(urlForImage('/team/ceo.webp'), '/team/ceo.webp');
});

test('the page banner photo is preloaded, since it is the first thing seen', () => {
  const markup = renderToStaticMarkup(createElement(PageBanner, { title: 'Company', image: '/banner.webp' } as never));
  assert.match(markup, /<link[^>]*rel="preload"[^>]*as="image"/);
});

test('an image far down the company page is not loaded eagerly, so it cannot compete with the banner', () => {
  const source = readFileSync('components/company/CompanyDelivering.tsx', 'utf8');
  assert.doesNotMatch(source, /loading="eager"/);
});
