import { test } from 'node:test';
import assert from 'node:assert/strict';
import nextConfig from '../next.config';
import sitemap from '../app/sitemap';

const redirects = async () => (await nextConfig.redirects?.()) ?? [];

test('the sitemap lists only addresses that answer 200, not the redirecting product indexes', () => {
  const urls = sitemap().map((entry) => entry.url);
  assert.ok(!urls.includes('https://nairatfoodservices.com/products'));
  assert.ok(!urls.includes('https://nairatfoodservices.com/ar/products'));
  assert.ok(urls.includes('https://nairatfoodservices.com/products/vegetables'));
  assert.ok(urls.includes('https://nairatfoodservices.com/ar/products/vegetables'));
});

test('the product indexes redirect permanently to the first category', async () => {
  const list = await redirects();
  for (const [source, destination] of [
    ['/products', '/products/vegetables'],
    ['/ar/products', '/ar/products/vegetables'],
  ]) {
    assert.deepEqual(list.find((r) => r.source === source), { source, destination, permanent: true });
  }
});

test('old product addresses reach the first category in one hop', async () => {
  const list = await redirects();
  const hops = (source: string) => list.find((r) => r.source === source)?.destination;
  for (const [source, destination] of [
    ['/our-products', '/products/vegetables'],
    ['/catalog', '/products/vegetables'],
    ['/ar/our-products', '/ar/products/vegetables'],
  ]) assert.equal(hops(source), destination, source);
});
