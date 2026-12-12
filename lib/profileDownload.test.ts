import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CompanyProfileDownload } from '../components/company/CompanyProfileDownload';
import { resolveProfileDownload } from './profileDownload';

const file = { url: 'https://cdn.sanity.io/files/p/production/abc.pdf', size: 2_516_582 };

test('builds a link that downloads the uploaded PDF under a readable name', () => {
  assert.deepEqual(resolveProfileDownload(file, 'Download Company Profile', 'Company Profile'), {
    url: `${file.url}?dl=Nairat-Company-Profile.pdf`,
    label: 'Download Company Profile',
    tabLabel: 'Company Profile',
    fileInfo: 'PDF · 2.4 MB',
  });
});

test('shows a small file in kilobytes', () => {
  assert.equal(resolveProfileDownload({ ...file, size: 350_000 }, 'Get it')?.fileInfo, 'PDF · 342 KB');
});

test('offers nothing until both a PDF and a button label exist', () => {
  assert.equal(resolveProfileDownload(null, 'Get it'), null);
  assert.equal(resolveProfileDownload(file, undefined), null);
});

test('renders a side tab that downloads the file and names its type and size', () => {
  const download = resolveProfileDownload(file, 'Download Company Profile');
  const markup = renderToStaticMarkup(createElement(CompanyProfileDownload, { download }));
  assert.match(markup, /href="[^"]+\?dl=Nairat-Company-Profile\.pdf"/);
  assert.match(markup, /Download Company Profile/);
  assert.match(markup, /PDF · 2\.4 MB/);
  assert.match(markup, /<a[^>]*class="[^"]*\bfixed\b/);
  assert.match(markup, /<a[^>]*aria-label="Download Company Profile, PDF · 2\.4 MB"/);
});

test('renders nothing when there is nothing to download', () => {
  assert.equal(renderToStaticMarkup(createElement(CompanyProfileDownload, { download: null })), '');
});

test('the resting tab shows its own text, and the file type when none is set', () => {
  const shown = (tabLabel?: string) =>
    renderToStaticMarkup(
      createElement(CompanyProfileDownload, { download: resolveProfileDownload(file, 'Get it', tabLabel) }),
    );
  assert.match(shown('Company Profile'), />Company Profile<\/span>/);
  assert.match(shown(), />PDF<\/span>/);
});
