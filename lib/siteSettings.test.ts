import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { client } from '../sanity/lib/client';
import { getSiteSettings } from '../sanity/lib/siteSettings';
import { renderCopyright } from './siteText';

type FetchStub = (query: string, params?: unknown, options?: unknown) => Promise<unknown>;
const mutableClient = client as unknown as { fetch: FetchStub };
const originalFetch = mutableClient.fetch;
beforeEach(() => {
  mutableClient.fetch = originalFetch;
});
afterEach(() => {
  mutableClient.fetch = originalFetch;
});

const pair = (name: string) => ({ [name]: `${name}-en`, [`${name}Ar`]: `${name}-ar` });

const settingsDocument = (overrides: Record<string, unknown> = {}) => ({
  navigation: [
    { _key: 'a', label: 'Home', labelAr: 'الرئيسية', path: '/' },
    {
      _key: 'b',
      label: 'Our Products',
      labelAr: 'منتجاتنا',
      children: [{ _key: 'c', label: 'Vegetables', labelAr: 'خضروات', path: '/products/vegetables' }],
    },
  ],
  ...pair('headerCtaLabel'),
  ...pair('footerHeadline'),
  ...pair('footerCtaLabel'),
  footerCtaPath: '/company',
  footerNavigation: [{ _key: 'd', label: 'Company', labelAr: 'الشركة', path: '/company' }],
  socialLinks: [
    { _key: 'e', platform: 'instagram', url: 'https://instagram.com/nairatshop', label: 'Nairat Shop on Instagram', labelAr: 'متجر نيرات' },
  ],
  copyrightText: 'Copyright © {year} Nairat. All rights reserved.',
  copyrightTextAr: 'حقوق النشر © {year} نيرات.',
  ...pair('privacyLabel'),
  ...pair('termsLabel'),
  ...pair('designCredit'),
  ...pair('breadcrumbHomeLabel'),
  ...pair('breadcrumbProductsLabel'),
  ...pair('whatsappLabel'),
  ...pair('languageToggleLabel'),
  ...pair('menuToggleLabel'),
  ...pair('productsMenuToggleLabel'),
  ...overrides,
});

const stub = (document: unknown) => {
  mutableClient.fetch = async () => document;
};

test('the header menu keeps its order, paths and dropdown children', async () => {
  stub(settingsDocument());
  const { navigation } = await getSiteSettings();
  assert.deepEqual(navigation[0], { label: { en: 'Home', ar: 'الرئيسية' }, path: '/', children: [] });
  assert.equal(navigation[1].path, undefined);
  assert.deepEqual(navigation[1].children, [
    { label: { en: 'Vegetables', ar: 'خضروات' }, path: '/products/vegetables' },
  ]);
});

test('footer text, links and social links are mapped in both languages', async () => {
  stub(settingsDocument());
  const { footer } = await getSiteSettings();
  assert.deepEqual(footer.headline, { en: 'footerHeadline-en', ar: 'footerHeadline-ar' });
  assert.equal(footer.ctaPath, '/company');
  assert.deepEqual(footer.navigation, [{ label: { en: 'Company', ar: 'الشركة' }, path: '/company' }]);
  assert.deepEqual(footer.socialLinks, [
    { platform: 'instagram', url: 'https://instagram.com/nairatshop', label: { en: 'Nairat Shop on Instagram', ar: 'متجر نيرات' } },
  ]);
  assert.equal(footer.copyright.en, 'Copyright © {year} Nairat. All rights reserved.');
});

test('optional footer parts may be empty: no social links, no design credit', async () => {
  stub(settingsDocument({ socialLinks: undefined, designCredit: '', designCreditAr: '' }));
  const { footer } = await getSiteSettings();
  assert.deepEqual(footer.socialLinks, []);
  assert.equal(footer.designCredit, null);
});

test('site settings cannot load when a required label is missing, and the error names it', async () => {
  stub(settingsDocument({ privacyLabelAr: '', breadcrumbHomeLabel: undefined }));
  await assert.rejects(getSiteSettings, /privacyLabelAr.*breadcrumbHomeLabel|breadcrumbHomeLabel.*privacyLabelAr/);
});

test('site settings cannot load without a menu', async () => {
  stub(settingsDocument({ navigation: [] }));
  await assert.rejects(getSiteSettings, /navigation/);
  stub(null);
  await assert.rejects(getSiteSettings, /siteSettings/);
});

test('the copyright line fills in the current year', () => {
  assert.equal(renderCopyright('Copyright © {year} Nairat.', 2026), 'Copyright © 2026 Nairat.');
  assert.equal(renderCopyright('No placeholder', 2026), 'No placeholder');
});
