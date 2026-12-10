import { PRODUCT_CATEGORY_SLUGS } from './productCategories';

/** The routes a menu or button may point to. Editors choose from this list in Studio. */
export const SITE_PATHS: Array<{ title: string; value: string }> = [
  { title: 'Home', value: '/' },
  { title: 'Company', value: '/company' },
  { title: 'Services', value: '/services' },
  { title: 'Sourcing & Quality', value: '/quality' },
  { title: 'Partners', value: '/partners' },
  { title: 'Contact Us', value: '/contact' },
  { title: 'Privacy Policy', value: '/privacy' },
  { title: 'Terms & Conditions', value: '/terms' },
  ...PRODUCT_CATEGORY_SLUGS.map((slug) => ({ title: `Products: ${slug}`, value: `/products/${slug}` })),
];
