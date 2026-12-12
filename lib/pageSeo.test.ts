import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { client } from '../sanity/lib/client';
import { sanityPageMetadata } from '../sanity/lib/seo';
import { schemaTypes } from '../sanity/schemaTypes';
import { SEO_DOCUMENT_TYPES } from '../sanity/schemaTypes/seoFields';
import { SEO_FIELD_NAMES } from './seoFieldNames';

type FetchStub = (query: string, params: { id: string }, options: { next: { tags: string[] } }) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

const seo = { seoTitle: 'Title', seoTitleAr: 'عنوان', seoDescription: 'Text', seoDescriptionAr: 'نص' };

function answerWith(document: object | null) {
  const asked: Array<{ id: string; tags: string[] }> = [];
  mutableClient.fetch = async (_query, params, options) => {
    asked.push({ id: params.id, tags: options.next.tags });
    return document;
  };
  return asked;
}

test('takes the title, description and sharing text from the page document', async () => {
  answerWith(seo);
  const metadata = await sanityPageMetadata('/company');
  assert.deepEqual(metadata.title, { absolute: 'Title | Nairat Food' });
  assert.equal(metadata.description, 'Text');
  assert.equal(metadata.openGraph?.title, 'Title | Nairat Food');
  assert.equal(metadata.openGraph?.description, 'Text');
  assert.equal(metadata.alternates?.canonical, '/company');
});

test('uses the Arabic fields on an Arabic page', async () => {
  answerWith(seo);
  const metadata = await sanityPageMetadata('/ar/company');
  assert.deepEqual(metadata.title, { absolute: 'عنوان | نيرات للأغذية' });
  assert.equal(metadata.description, 'نص');
});

test('reads each address from its own document, under the tag the webhook refreshes', async () => {
  const asked = answerWith(seo);
  await sanityPageMetadata('/');
  await sanityPageMetadata('/ar/quality');
  await sanityPageMetadata('/products/fruits');
  assert.deepEqual(asked, [
    { id: 'homePage-singleton', tags: ['homePage'] },
    { id: 'qualityPage-singleton', tags: ['qualityPage'] },
    { id: 'categoryPage-fruits', tags: ['categoryPage'] },
  ]);
});

test('refuses to build a page whose SEO text is missing, and names the field', async () => {
  answerWith({ ...seo, seoDescriptionAr: '' });
  await assert.rejects(sanityPageMetadata('/terms'), /termsPage.*seoDescriptionAr/);
});

test('Studio requires the SEO fields on every page document', () => {
  for (const typeName of SEO_DOCUMENT_TYPES) {
    const type = schemaTypes.find((candidate) => candidate.name === typeName) as unknown as {
      fields: Array<{ name: string }>;
    };
    const names = type.fields.map((field) => field.name);
    for (const name of SEO_FIELD_NAMES) assert.ok(names.includes(name), `${typeName} has no ${name}`);
  }
});
