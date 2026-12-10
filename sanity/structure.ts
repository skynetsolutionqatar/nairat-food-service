import type { ListItemBuilder, StructureBuilder, StructureResolver } from 'sanity/structure';
import { apiVersion } from './env';

/**
 * Studio navigation: one section per website page. Each section holds the page's own document
 * and every list that page shows (products, services, certificates, partners), so an editor never
 * has to know where a piece of content is stored.
 */

const PRODUCT_CATEGORIES = [
  { slug: 'vegetables', title: 'Fresh Vegetables' },
  { slug: 'fruits', title: 'Fresh Fruits' },
  { slug: 'leafy-herbs', title: 'Leafy & Herbs' },
  { slug: 'specialty-gourmet', title: 'Specialty & Gourmet' },
] as const;

function singleton(S: StructureBuilder, type: string, title: string, documentTitle = title): ListItemBuilder {
  return S.listItem()
    .title(title)
    .child(S.document().schemaType(type).documentId(`${type}-singleton`).title(documentTitle));
}

function documentsOfType(S: StructureBuilder, type: string, title: string, filter?: string): ListItemBuilder {
  return S.listItem()
    .title(title)
    .schemaType(type)
    .child(
      S.documentList()
        .title(title)
        .apiVersion(apiVersion)
        .filter(filter ?? `_type == "${type}"`),
    );
}

function pageSection(S: StructureBuilder, title: string, items: ListItemBuilder[]): ListItemBuilder {
  return S.listItem().title(title).child(S.list().title(title).items(items));
}

function productCategory(S: StructureBuilder, slug: string, title: string): ListItemBuilder {
  return pageSection(S, title, [
    S.listItem()
      .title('Banner & Headings')
      .child(
        S.document()
          .schemaType('categoryPage')
          .documentId(`categoryPage-${slug}`)
          .title(`${title}: Banner & Headings`),
      ),
    documentsOfType(S, 'product', 'Products', `_type == "product" && category == "${slug}"`),
  ]);
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Nairat Food Services CMS')
    .items([
      pageSection(S, 'Home', [
        singleton(S, 'homePage', 'Page Sections'),
        documentsOfType(S, 'partner', 'Partner Logos'),
      ]),
      pageSection(S, 'Company', [
        singleton(S, 'companyPage', 'Page Sections'),
        singleton(S, 'companyProfile', 'Company Profile & Numbers'),
      ]),
      pageSection(
        S,
        'Our Products',
        PRODUCT_CATEGORIES.map(({ slug, title }) => productCategory(S, slug, title)),
      ),
      pageSection(S, 'Sourcing & Quality', [
        singleton(S, 'qualityPage', 'Page Sections'),
        documentsOfType(S, 'qualityCert', 'Quality Certificates'),
      ]),
      pageSection(S, 'Services', [
        singleton(S, 'servicesPage', 'Page Banner'),
        documentsOfType(S, 'service', 'Service Cards'),
      ]),
      pageSection(S, 'Partners', [
        singleton(S, 'partnersPage', 'Page Sections'),
        documentsOfType(S, 'partner', 'Partner Organisations'),
      ]),
      pageSection(S, 'Contact Us', [
        singleton(S, 'contactPage', 'Page Sections'),
        singleton(S, 'companyProfile', 'Phone, Email & Address (Company Profile)'),
      ]),
      singleton(S, 'siteSettings', 'Site Settings', 'Site Settings: menu, footer and shared labels'),
      S.divider(),
      singleton(S, 'privacyPage', 'Privacy Policy'),
      singleton(S, 'termsPage', 'Terms & Conditions'),
    ]);
