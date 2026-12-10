import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { client } from '../sanity/lib/client';
import { getContactPageContent } from '../sanity/lib/data';
import { CONTACT_FORM_LABELS } from './contactFormLabels';

type FetchStub = (query: string, params?: unknown, options?: unknown) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;
beforeEach(() => {
  mutableClient.fetch = originalFetch;
});
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

const contactDocument = (overrides: Record<string, unknown> = {}) => ({
  ...Object.fromEntries(CONTACT_FORM_LABELS.flatMap(({ name }) => [[name, `${name}-en`], [`${name}Ar`, `${name}-ar`]])),
  ...overrides,
});

test('every form label is mapped in both languages', async () => {
  mutableClient.fetch = async () => contactDocument();
  const { formLabels } = await getContactPageContent();
  assert.equal(Object.keys(formLabels).length, CONTACT_FORM_LABELS.length);
  assert.deepEqual(formLabels.formNameLabel, { en: 'formNameLabel-en', ar: 'formNameLabel-ar' });
  assert.deepEqual(formLabels.whatsappContactLabel, { en: 'whatsappContactLabel-en', ar: 'whatsappContactLabel-ar' });
});

test('the contact page cannot load when a form label is missing, and the error names it', async () => {
  mutableClient.fetch = async () => contactDocument({ formSendErrorAr: '', telLabel: undefined });
  await assert.rejects(getContactPageContent, /formSendErrorAr.*telLabel|telLabel.*formSendErrorAr/);
});
