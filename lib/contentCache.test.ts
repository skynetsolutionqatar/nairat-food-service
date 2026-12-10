import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { CONTENT_REVALIDATE_SECONDS, contentFetchOptions } from '../sanity/lib/contentCache';

const originalEnvironment = process.env.NODE_ENV;
const setEnvironment = (value: string) => {
  (process.env as Record<string, string | undefined>).NODE_ENV = value;
};

afterEach(() => setEnvironment(originalEnvironment ?? 'test'));

test('the safety-net timer is one hour', () => {
  assert.equal(CONTENT_REVALIDATE_SECONDS, 3600);
});

test('production fetches carry the tags and the shared timer', () => {
  setEnvironment('production');
  assert.deepEqual(contentFetchOptions(['products', 'productsPage']), {
    next: { tags: ['products', 'productsPage'], revalidate: CONTENT_REVALIDATE_SECONDS },
  });
});

test('development fetches are never cached', () => {
  setEnvironment('development');
  assert.deepEqual(contentFetchOptions(['products']), { next: { tags: ['products'], revalidate: 0 } });
});

test('a fetch without tags is refused, so the webhook can always reach it', () => {
  assert.throws(() => contentFetchOptions([]), /tag/i);
});
