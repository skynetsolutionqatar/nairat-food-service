/**
 * Which cache tags to refresh when a Sanity document is published. Each tag is attached to the
 * queries in `sanity/lib/data.ts`. A test checks that every schema type is listed here and that
 * every tag the site reads with can be refreshed by some document.
 */
export interface WebhookDocument {
  _type?: string;
  /** Category slug; present on `categoryPage` documents. */
  category?: string;
}

const TAGS_BY_DOCUMENT_TYPE: Record<string, string[]> = {
  // The home page shows products in its tiles, so a product edit also refreshes it.
  product: ['products', 'homePage'],
  partner: ['partners'],
  service: ['services'],
  qualityCert: ['quality'],
  companyProfile: ['company'],
  homePage: ['homePage'],
  companyPage: ['companyPage'],
  qualityPage: ['qualityPage'],
  servicesPage: ['servicesPage'],
  partnersPage: ['partnersPage'],
  contactPage: ['contactPage'],
  productsPage: ['productsPage'],
  categoryPage: ['categoryPage', 'productsPage'],
  privacyPage: ['privacyPage'],
  termsPage: ['termsPage'],
};

export function getTagsForDocument(document: WebhookDocument | null | undefined): string[] {
  const type = document?._type;
  if (!type || !(type in TAGS_BY_DOCUMENT_TYPE)) return [];
  const tags = [...TAGS_BY_DOCUMENT_TYPE[type]];
  if (type === 'categoryPage' && document?.category) tags.push(`category-${document.category}`);
  return tags;
}
