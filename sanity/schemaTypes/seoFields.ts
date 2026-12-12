import { defineField } from 'sanity';
import { SEO_FIELD_NAMES } from '../../lib/seoFieldNames';

/** Documents that stand for a page of the website. */
export const SEO_DOCUMENT_TYPES = [
  'homePage',
  'companyPage',
  'servicesPage',
  'qualityPage',
  'partnersPage',
  'contactPage',
  'categoryPage',
  'privacyPage',
  'termsPage',
] as const;

// Leaves room for the " | Nairat Food" the site adds, within the 60 characters Google shows.
const TITLE_LENGTH = 46;
const DESCRIPTION_LENGTH = 160;

const [titleName, titleArName, descriptionName, descriptionArName] = SEO_FIELD_NAMES;

const FIELDS = [
  { name: titleName, title: 'Page Name for the Title (EN)', type: 'string', length: TITLE_LENGTH },
  { name: titleArName, title: 'Page Name for the Title (AR)', type: 'string', length: TITLE_LENGTH },
  { name: descriptionName, title: 'Description (EN)', type: 'text', length: DESCRIPTION_LENGTH },
  { name: descriptionArName, title: 'Description (AR)', type: 'text', length: DESCRIPTION_LENGTH },
] as const;

export const seoFieldset = {
  name: 'seo',
  title: 'Search and Sharing (SEO)',
  options: { collapsible: true, collapsed: true },
};

/** What search engines and link previews show for a page. */
export const seoFields = FIELDS.map(({ name, title, type, length }) =>
  defineField({
    name,
    title,
    type,
    description:
      type === 'string'
        ? `The title reads "this name | Nairat Food". Aim for ${length} characters or fewer.`
        : `Shown in search results and shared links. Aim for ${length} characters or fewer.`,
    fieldset: seoFieldset.name,
    validation: (rule) => [rule.required(), rule.max(length).warning('Search results may cut this off.')],
  }),
);
