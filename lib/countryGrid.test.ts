import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PartnerCountryGrid } from '../components/partners/PartnerCountryGrid';
import { LocaleProvider } from '../context/LocaleContext';

const router = {} as never;
const settings = {} as never;

function gridWith(globalCountries: object[]) {
  const content = { globalEyebrow: 'Sources', globalTitle: 'Supplier countries', globalCountries } as never;
  const grid = createElement(PartnerCountryGrid, { content });
  const localeProps = { locale: 'en' as const, settings, children: grid };
  const page = createElement(LocaleProvider, localeProps);
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router }, page));
}

test('shows the countries Sanity lists', () => {
  const markup = gridWith([{ _key: 'a', name: 'Spain', nameAr: 'إسبانيا', flag: '/flags/spain.svg' }]);
  assert.match(markup, /Spain/);
  assert.doesNotMatch(markup, /Jordan/);
});

test('hides the section when Sanity lists no countries, with no built-in list to fall back on', () => {
  assert.equal(gridWith([]), '');
});
