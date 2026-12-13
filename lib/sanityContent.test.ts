import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { client } from '../sanity/lib/client';
import * as content from '../sanity/lib/data';

type FetchStub = (query: string, params?: unknown, options?: unknown) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;

beforeEach(() => {
  mutableClient.fetch = originalFetch;
});
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

function stubFetch(result: unknown | (() => unknown)): void {
  mutableClient.fetch = async () => {
    if (typeof result === 'function') return (result as () => unknown)();
    return result;
  };
}

const fail = () => {
  throw new Error('Sanity unreachable');
};

const image = { _type: 'image', asset: { _ref: 'image-abc123-100x100-jpg', _type: 'reference' } };
const sanityProduct = (slug: string, name: string) => ({ _id: slug, slug, name, nameAr: name, image });
const sanityPartner = (id: string, name: string) => ({ _id: id, name, category: 'hypermarket', logo: image });

// --- Lists replace the local copy; they are never merged with it -------------------------

test('products: a Sanity list is used as it is, with no local items added', async () => {
  stubFetch([sanityProduct('fruits-test-mango', 'Test Mango'), sanityProduct('fruits-test-kiwi', 'Test Kiwi')]);
  const products = await content.getProducts('fruits');
  assert.deepEqual(products.map((product) => product.name), ['Test Mango', 'Test Kiwi']);
});

test('partners: a Sanity list is used as it is, with no local items added', async () => {
  stubFetch([sanityPartner('partner-test-a', 'Test Partner A')]);
  const partners = await content.getPartners();
  assert.deepEqual(partners.map((partner) => partner.name), ['Test Partner A']);
});

// --- A failed or empty fetch throws, so Next.js keeps the last good cached page -----------

const listGetters: Array<[string, () => Promise<unknown>]> = [
  ['getProducts', () => content.getProducts()],
  ['getProducts(category)', () => content.getProducts('fruits')],
  ['getFeaturedProducts', () => content.getFeaturedProducts()],
  ['getPartners', () => content.getPartners()],
  ['getServices', () => content.getServices()],
  ['getQualityCertificates', () => content.getQualityCertificates()],
];

for (const [name, getter] of listGetters) {
  test(`${name}: rejects when the fetch fails`, async () => {
    stubFetch(fail);
    await assert.rejects(getter, /Sanity unreachable|ContentFetchError|could not/i);
  });

  test(`${name}: rejects when Sanity returns an empty list`, async () => {
    stubFetch([]);
    await assert.rejects(getter);
  });
}

const documentGetters: Array<[string, () => Promise<unknown>]> = [
  ['getCompanyProfile', () => content.getCompanyProfile()],
  ['getHomePageContent', () => content.getHomePageContent()],
  ['getCompanyPageContent', () => content.getCompanyPageContent()],
  ['getQualityPageContent', () => content.getQualityPageContent()],
  ['getServicesPageContent', () => content.getServicesPageContent()],
  ['getPartnersPageContent', () => content.getPartnersPageContent()],
  ['getContactPageContent', () => content.getContactPageContent()],
  ['getCategorySection', () => content.getCategorySection('fruits')],
  ['getPrivacyPageContent', () => content.getPrivacyPageContent()],
  ['getTermsPageContent', () => content.getTermsPageContent()],
];

for (const [name, getter] of documentGetters) {
  test(`${name}: rejects when the fetch fails`, async () => {
    stubFetch(fail);
    await assert.rejects(getter);
  });

  test(`${name}: rejects when the document does not exist`, async () => {
    stubFetch(null);
    await assert.rejects(getter);
  });
}

// --- Every query carries cache tags, so the webhook can reach it --------------------------

test('every content fetch is tagged and uses the shared cache timer', async () => {
  const seen: Array<{ name: string; options: unknown }> = [];
  let current = '';
  mutableClient.fetch = async (_query, _params, options) => {
    seen.push({ name: current, options });
    return null;
  };
  for (const [name, getter] of [...listGetters, ...documentGetters]) {
    current = name;
    await getter().catch(() => undefined);
  }
  assert.ok(seen.length > 0);
  for (const { name, options } of seen) {
    const next = (options as { next?: { tags?: string[]; revalidate?: number } } | undefined)?.next;
    assert.ok(next?.tags && next.tags.length > 0, `${name}: query has no cache tags`);
    assert.ok(next?.revalidate === 3600 || next?.revalidate === 0, `${name}: query sets its own timer (${next?.revalidate})`);
  }
});

test('products: an item without an image stops the read and names the item', async () => {
  stubFetch([sanityProduct('fruits-test-mango', 'Test Mango'), { _id: 'fruits-no-image', slug: 'fruits-no-image', name: 'No Image' }]);
  await assert.rejects(() => content.getProducts('fruits'), /fruits-no-image.*image/);
});

// --- Service cards carry their own button label and enquiry type --------------------------

const sanityService = (overrides: Record<string, unknown> = {}) => ({
  _id: 'service-retail',
  slug: 'retail-supply',
  title: 'Retail Supply',
  titleAr: 'توريد التجزئة',
  description: 'D',
  descriptionAr: 'و',
  features: [{ en: 'One', ar: 'واحد' }],
  image,
  order: 1,
  actionLabel: 'Enquire for Retail Supply',
  actionLabelAr: 'استفسر عن توريد التجزئة',
  enquiryType: 'retail',
  ...overrides,
});

test('services: the button label and enquiry type come from the Sanity document', async () => {
  stubFetch([sanityService()]);
  const [service] = await content.getServices();
  assert.deepEqual(service.actionLabel, { en: 'Enquire for Retail Supply', ar: 'استفسر عن توريد التجزئة' });
  assert.equal(service.enquiryType, 'retail');
});

test('services: a card without a button label or enquiry type stops the read and names the fields', async () => {
  stubFetch([sanityService({ actionLabel: '', enquiryType: undefined })]);
  await assert.rejects(() => content.getServices(), /service-retail.*actionLabel.*enquiryType/);
});

test('the partners page no longer carries its own copy of the retail partners', async () => {
  stubFetch({
    localPartnerImage: image,
    retailPartners: [{ _key: 'x', name: 'Old Embedded Partner' }],
    globalCountries: [],
  });
  const pageContent = (await content.getPartnersPageContent()) as unknown as Record<string, unknown>;
  assert.equal('retailPartners' in pageContent, false);
});

test('company profile carries the address and P.O. Box in both languages', async () => {
  stubFetch({
    name: 'Nairat',
    phone: '+974 1',
    email: 'a@b.c',
    address: 'Street 37',
    addressAr: 'شارع 37',
    poBox: 'P.O. Box 1',
    poBoxAr: 'ص.ب 1',
    warehouseArea: '5,000 m²',
    whatsapp: '+974 2',
  });
  const profile = await content.getCompanyProfile();
  assert.deepEqual(profile.contact, {
    address: 'Street 37',
    addressAr: 'شارع 37',
    poBox: 'P.O. Box 1',
    poBoxAr: 'ص.ب 1',
    phone: '+974 1',
    email: 'a@b.c',
  });
});

// --- Product cards show a short description in the reader's language ----------------------

test('products: each item carries its short description in both languages', async () => {
  stubFetch([
    { ...sanityProduct('fruits-test-mango', 'Test Mango'), description: 'Sweet.', descriptionAr: 'حلو.' },
    sanityProduct('fruits-test-kiwi', 'Test Kiwi'),
  ]);
  const [mango, kiwi] = await content.getProducts('fruits');
  assert.deepEqual([mango.description, mango.descriptionAr], ['Sweet.', 'حلو.']);
  assert.deepEqual([kiwi.description, kiwi.descriptionAr], ['', '']);
});
