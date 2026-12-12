import type { Metadata } from 'next';
import { pageTitle } from '@/lib/brand';
import { withPageAddress } from '@/lib/pageMetadata';
import { SEO_FIELD_NAMES } from '@/lib/seoFieldNames';
import { fetchDocument, type SanityDocument } from './contentFetch';
import { requireFields } from './contentGuards';

const SEO_QUERY = `*[_id == $id][0]{ ${SEO_FIELD_NAMES.join(', ')} }`;

const SITE_NAME = { en: 'Nairat Food Services', ar: 'نيرات للخدمات الغذائية' };

/** The metadata of the page at `path`, as written in Studio. */
export async function sanityPageMetadata(path: string): Promise<Metadata> {
  const locale = /^\/ar(\/|$)/.test(path) ? 'ar' : 'en';
  const { type, id } = documentFor(path.replace(/^\/ar(?=\/|$)/, '') || '/');
  const document = requireFields(type, await fetchDocument<SanityDocument>(type, SEO_QUERY, { id }, [type]), [
    ...SEO_FIELD_NAMES,
  ]);
  const suffix = locale === 'ar' ? 'Ar' : '';
  const title = pageTitle(document[`seoTitle${suffix}`], locale);
  const description: string = document[`seoDescription${suffix}`];

  return withPageAddress(path, {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME[locale],
      locale: locale === 'ar' ? 'ar_QA' : 'en_US',
      type: 'website',
    },
  });
}

function documentFor(englishPath: string): { type: string; id: string } {
  if (englishPath.startsWith('/products/')) {
    return { type: 'categoryPage', id: `categoryPage-${englishPath.slice('/products/'.length)}` };
  }
  const type = englishPath === '/' ? 'homePage' : `${englishPath.slice(1)}Page`;
  return { type, id: `${type}-singleton` };
}
