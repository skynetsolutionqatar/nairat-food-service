import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { client } from '../sanity/lib/client';
import { getHomePageContent } from '../sanity/lib/data';

type FetchStub = (query: string, params?: unknown, options?: unknown) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;
beforeEach(() => {
  mutableClient.fetch = originalFetch;
});
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

const strengthFields = (prefix: string, name: string) => ({
  [`${prefix}Figure`]: `${name}-figure`,
  [`${prefix}FigureAr`]: `${name}-figure-ar`,
  [`${prefix}Title`]: `${name}-title`,
  [`${prefix}TitleAr`]: `${name}-title-ar`,
  [`${prefix}Highlight`]: `${name}-highlight`,
  [`${prefix}HighlightAr`]: `${name}-highlight-ar`,
  [`${prefix}Description`]: `${name}-description`,
  [`${prefix}DescriptionAr`]: `${name}-description-ar`,
});

const requiredText = Object.fromEntries(
  ['heroTitleLine1', 'heroTitleLine2', 'heroSubtitle', 'heroCtaPrimary', 'ctaButtonText', 'servicesCtaText'].flatMap((name) => [
    [name, `${name}-en`],
    [`${name}Ar`, `${name}-ar`],
  ]),
);

const homeDocument = (overrides: Record<string, unknown> = {}) => ({
  ...requiredText,
  strengthsImage: { _type: 'image', asset: { _ref: 'image-abc123-100x100-jpg', _type: 'reference' } },
  productRails: [
    {
      _key: 'rail-fruits',
      category: 'fruits',
      label: 'Fresh Fruits',
      labelAr: 'فواكه طازجة',
      tone: 'green',
      products: [
        { _id: 'p1', slug: 'fruits-mango', name: 'Mango', nameAr: 'مانجو', variety: 'Kesar', origin: 'India', temp: '+8°C' },
      ],
    },
    { _key: 'rail-veg', category: 'vegetables', label: 'Vegetables', labelAr: 'خضروات', tone: 'forest', products: [] },
  ],
  ...strengthFields('strengthsChiller', 'chiller'),
  ...strengthFields('strengthsWarehouse', 'warehouse'),
  ...strengthFields('strengthsFleet', 'fleet'),
  ...strengthFields('strengthsOrigin', 'origin'),
  ...overrides,
});

const stubHome = (document: unknown) => {
  mutableClient.fetch = async () => document;
};

test('product rails come from Sanity with their referenced products', async () => {
  stubHome(homeDocument());
  const { productRails } = await getHomePageContent();
  assert.equal(productRails.length, 2);
  assert.deepEqual(
    { slug: productRails[0].slug, label: productRails[0].label, tone: productRails[0].tone },
    { slug: 'fruits', label: { en: 'Fresh Fruits', ar: 'فواكه طازجة' }, tone: 'green' },
  );
  assert.equal(productRails[0].products[0].id, 'fruits-mango');
  assert.equal(productRails[0].products[0].name, 'Mango');
  assert.equal(productRails[1].tone, 'forest');
});

test('strengths cards carry figure, title, highlight and description in both languages', async () => {
  stubHome(homeDocument());
  const { strengthsCards } = await getHomePageContent();
  assert.deepEqual(strengthsCards.map((card) => card.id), ['chiller-rooms', 'warehouse', 'fleet', 'sourced-origin']);
  assert.deepEqual(strengthsCards[0], {
    id: 'chiller-rooms',
    figure: { en: 'chiller-figure', ar: 'chiller-figure-ar' },
    title: { en: 'chiller-title', ar: 'chiller-title-ar' },
    highlight: { en: 'chiller-highlight', ar: 'chiller-highlight-ar' },
    description: { en: 'chiller-description', ar: 'chiller-description-ar' },
  });
});

test('the home page cannot load without product rails', async () => {
  stubHome(homeDocument({ productRails: [] }));
  await assert.rejects(getHomePageContent, /productRails/);
  stubHome(homeDocument({ productRails: undefined }));
  await assert.rejects(getHomePageContent, /productRails/);
});

test('the home page cannot load when a strengths description is missing', async () => {
  stubHome(homeDocument({ strengthsFleetDescription: '' }));
  await assert.rejects(getHomePageContent, /strengthsFleetDescription/);
});
