import type { Metadata } from 'next';

/**
 * Adds what depends on a page's own address: its canonical link, its other-language version and the
 * Twitter preview text. Without this a page would inherit these from another page.
 */
export function withPageAddress(path: string, metadata: Metadata): Metadata {
  const english = path.replace(/^\/ar(?=\/|$)/, '') || '/';
  const arabic = english === '/' ? '/ar' : `/ar${english}`;
  return {
    ...metadata,
    ...twitterPreview(metadata.openGraph),
    alternates: { canonical: path, languages: { en: english, ar: arabic, 'x-default': english } },
  };
}

function twitterPreview(openGraph: Metadata['openGraph']): Pick<Metadata, 'twitter'> {
  if (!openGraph?.title) return {};
  return { twitter: { card: 'summary_large_image', title: openGraph.title, description: openGraph.description } };
}
