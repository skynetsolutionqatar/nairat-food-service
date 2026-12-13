import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { ProductCard } from '../components/products/ProductCard';
import { LocaleProvider, type Locale } from '../context/LocaleContext';

const settings = { headerCtaLabel: { en: 'Contact Us', ar: 'تواصل معنا' } } as never;
const product = { id: 'p', name: 'Mango', nameAr: 'مانجو', description: 'Sweet.', descriptionAr: '', imageUrl: '/mango.jpg' } as never;

function card(locale: Locale): string {
  const children = createElement(ProductCard, { product });
  const localeProps = { locale, settings, children };
  const page = createElement(LocaleProvider, localeProps);
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: {} as never }, page));
}

test('the whole product card links to the contact page and says so', () => {
  const markup = card('en');
  assert.match(markup, /^<a [^>]*href="\/contact"/);
  assert.match(markup, /cursor-pointer/);
  assert.match(markup, /Contact Us/);
});

test('an Arabic product card links to the Arabic contact page', () => {
  const markup = card('ar');
  assert.match(markup, /^(<link[^>]*>)?<a [^>]*href="\/ar\/contact"/);
  assert.match(markup, /تواصل معنا/);
});

test('the contact tag waits for hover or keyboard focus on devices that can hover', () => {
  const tag = card('en').match(/<span class="([^"]*)">Contact Us/)?.[1] ?? '';
  assert.match(tag, /\[@media\(hover:hover\)\]:opacity-0/);
  assert.match(tag, /group-hover:opacity-100/);
  assert.match(tag, /group-focus-visible:opacity-100/);
});
