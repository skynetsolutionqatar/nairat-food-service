import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { schemaTypes } from '../sanity/schemaTypes';
import { client } from '../sanity/lib/client';
import * as content from '../sanity/lib/data';
import { getSiteSettings } from '../sanity/lib/siteSettings';
import { PRODUCT_CATEGORY_SLUGS } from './productCategories';
import { getTagsForDocument } from './revalidationTags';

type FetchStub = (query: string, params?: unknown, options?: unknown) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;
beforeEach(() => {
  mutableClient.fetch = originalFetch;
});
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

/** Calls every content getter against a stub and returns every cache tag the code reads with. */
async function collectTagsUsedByTheSite(): Promise<Set<string>> {
  const tags = new Set<string>();
  mutableClient.fetch = async (_query, _params, options) => {
    (options as { next?: { tags?: string[] } } | undefined)?.next?.tags?.forEach((tag) => tags.add(tag));
    return null;
  };
  const getters: Array<() => Promise<unknown>> = [
    () => content.getProducts(),
    () => content.getProducts('fruits'),
    () => content.getFeaturedProducts(),
    () => content.getPartners(),
    () => content.getServices(),
    () => content.getQualityCertificates(),
    () => content.getCompanyProfile(),
    () => content.getHomePageContent(),
    () => content.getCompanyPageContent(),
    () => content.getQualityPageContent(),
    () => content.getServicesPageContent(),
    () => content.getPartnersPageContent(),
    () => content.getContactPageContent(),
    () => content.getPrivacyPageContent(),
    () => content.getTermsPageContent(),
    () => getSiteSettings(),
    ...PRODUCT_CATEGORY_SLUGS.map((slug) => () => content.getCategorySection(slug)),
  ];
  for (const getter of getters) await getter().catch(() => undefined);
  return tags;
}

test('every document type in the schema refreshes at least one cache tag', () => {
  for (const type of schemaTypes) {
    assert.ok(getTagsForDocument({ _type: type.name, category: 'fruits' }).length > 0, `${type.name} has no cache tag`);
  }
});

test('every cache tag the site reads with can be refreshed by some document', async () => {
  const refreshable = new Set(
    schemaTypes.flatMap((type) =>
      PRODUCT_CATEGORY_SLUGS.flatMap((category) => getTagsForDocument({ _type: type.name, category })),
    ),
  );
  const used = await collectTagsUsedByTheSite();
  assert.ok(used.size > 0);
  const unreachable = [...used].filter((tag) => !refreshable.has(tag));
  assert.deepEqual(unreachable, [], 'these tags are read but no document type refreshes them');
});

test('a category page refreshes its own category tag', () => {
  assert.ok(getTagsForDocument({ _type: 'categoryPage', category: 'fruits' }).includes('category-fruits'));
  assert.ok(!getTagsForDocument({ _type: 'categoryPage' }).some((tag) => tag.startsWith('category-')));
});

test('a product edit also refreshes the home page, which shows products in its tiles', () => {
  const tags = getTagsForDocument({ _type: 'product' });
  assert.ok(tags.includes('products'));
  assert.ok(tags.includes('homePage'));
});

test('privacy, terms and category pages are covered', () => {
  for (const type of ['privacyPage', 'termsPage', 'categoryPage']) {
    assert.ok(getTagsForDocument({ _type: type }).includes(type), `${type} does not refresh its own tag`);
  }
});

test('unknown or missing documents refresh nothing', () => {
  assert.deepEqual(getTagsForDocument({ _type: 'somethingElse' }), []);
  assert.deepEqual(getTagsForDocument({}), []);
  assert.deepEqual(getTagsForDocument(null), []);
});
