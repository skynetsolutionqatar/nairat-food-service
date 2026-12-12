import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtPages, skipWithoutBuild as skip } from './builtPages';

const SITE = 'https://nairatfoodservices.com';

/** 'index.html' is served at '/', 'ar/company.html' at '/ar/company'. */
const addressOf = (file: string) => (file === 'index.html' ? '' : `/${file.replace(/\.html$/, '')}`);
const englishOf = (path: string) => path.replace(/^\/ar(?=\/|$)/, '');

const linkTags = (html: string) => html.match(/<link [^>]*>/g) ?? [];
const attribute = (tag: string | undefined, name: string) => tag?.match(new RegExp(` ${name}="([^"]*)"`, 'i'))?.[1];
const canonical = (html: string) => attribute(linkTags(html).find((tag) => tag.includes('rel="canonical"')), 'href');
const alternate = (html: string, language: string) =>
  attribute(linkTags(html).find((tag) => attribute(tag, 'hrefLang') === language), 'href');
const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];

test('each page names itself as the canonical address', { skip }, () => {
  for (const [file, html] of builtPages()) assert.equal(canonical(html), `${SITE}${addressOf(file)}`, file);
});

test('each page links to its own English and Arabic versions', { skip }, () => {
  for (const [file, html] of builtPages()) {
    const english = englishOf(addressOf(file));
    assert.equal(alternate(html, 'en'), `${SITE}${english}`, file);
    assert.equal(alternate(html, 'ar'), `${SITE}/ar${english}`, file);
    assert.equal(alternate(html, 'x-default'), `${SITE}${english}`, file);
  }
});

test('a Twitter preview shows the same text as any other preview of the page', { skip }, () => {
  for (const [file, html] of builtPages()) {
    assert.equal(meta(html, 'twitter:title'), meta(html, 'og:title'), file);
    assert.equal(meta(html, 'twitter:description'), meta(html, 'og:description'), file);
  }
});

test('product pages do not skip a heading level', { skip }, () => {
  for (const [file, html] of builtPages().filter(([name]) => name.includes('products/'))) {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const levels = [...main.matchAll(/<h([1-6])[ >]/g)].map((match) => Number(match[1]));
    levels.forEach((level, index) => assert.ok(index === 0 || level - levels[index - 1] <= 1, `${file}: ${levels}`));
  }
});
