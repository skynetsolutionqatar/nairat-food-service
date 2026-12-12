import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroPoster } from '../components/modules/HeroPoster';
import { compressedImageUrl } from './compressedImageUrl';

const poster = 'https://cdn.sanity.io/images/project/production/abc-1920x1080.webp';

test('asks Sanity for a compressed, width-limited image in a format the browser accepts', () => {
  assert.equal(compressedImageUrl(poster, 1920), `${poster}?auto=format&fit=max&w=1920&q=70`);
});

test('leaves other addresses and empty values alone', () => {
  assert.equal(compressedImageUrl('/hero-poster.webp', 1920), '/hero-poster.webp');
  assert.equal(compressedImageUrl('', 1920), '');
});

test('preloads each poster at high priority for its own screen size only', () => {
  const markup = renderToStaticMarkup(createElement(HeroPoster, { desktopUrl: '/wide.webp', mobileUrl: '/tall.webp' }));
  const preloads = markup.match(/<link[^>]*rel="preload"[^>]*>/g) ?? [];
  assert.equal(preloads.length, 2);
  assert.match(preloads.join(), /href="\/tall\.webp"[^>]*media="\(max-width: 767px\)"/);
  assert.match(preloads.join(), /href="\/wide\.webp"[^>]*media="\(min-width: 768px\)"/);
  assert.equal(preloads.filter((link) => /fetchpriority="high"/i.test(link)).length, 2);
});

test('renders nothing for a poster that is not set', () => {
  assert.equal(renderToStaticMarkup(createElement(HeroPoster, {})), '');
});
