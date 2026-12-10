import { defineField, defineType } from 'sanity';
import { SITE_PATHS } from '../../../lib/sitePaths';

const pathOptions = { list: SITE_PATHS };

/** An English field plus its Arabic twin. */
function bilingual(name: string, title: string, fieldset: string, options: { required?: boolean; description?: string } = {}) {
  const required = options.required ?? true;
  return [
    defineField({
      name,
      title: `${title} (EN)`,
      description: options.description,
      type: 'string',
      fieldset,
      validation: required ? (rule) => rule.required() : undefined,
    }),
    defineField({
      name: `${name}Ar`,
      title: `${title} (AR)`,
      type: 'string',
      fieldset,
      validation: required ? (rule) => rule.required() : undefined,
    }),
  ];
}

const linkFields = [
  defineField({ name: 'label', title: 'Label (EN)', type: 'string', validation: (rule) => rule.required() }),
  defineField({ name: 'labelAr', title: 'Label (AR)', type: 'string', validation: (rule) => rule.required() }),
  defineField({ name: 'path', title: 'Page', type: 'string', options: pathOptions }),
];

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fieldsets: [
    { name: 'header', title: 'Header & Menu', options: { collapsible: true } },
    { name: 'footer', title: 'Footer', options: { collapsible: true } },
    { name: 'labels', title: 'Shared Labels', options: { collapsible: true } },
  ],
  fields: [
    defineField({
      name: 'navigation',
      title: 'Header Menu',
      description: 'An item with sub-links becomes a dropdown and needs no page of its own.',
      type: 'array',
      fieldset: 'header',
      validation: (rule) => rule.required().min(1),
      of: [
        {
          type: 'object',
          name: 'navItem',
          fields: [
            ...linkFields,
            defineField({
              name: 'children',
              title: 'Dropdown links',
              type: 'array',
              of: [{ type: 'object', name: 'navLink', fields: linkFields, preview: { select: { title: 'label', subtitle: 'path' } } }],
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'path' } },
        },
      ],
    }),
    ...bilingual('headerCtaLabel', 'Header Button', 'header'),

    ...bilingual('footerHeadline', 'Footer Headline', 'footer'),
    ...bilingual('footerCtaLabel', 'Footer Button', 'footer'),
    defineField({
      name: 'footerCtaPath',
      title: 'Footer Button Page',
      type: 'string',
      fieldset: 'footer',
      options: pathOptions,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'footerNavigation',
      title: 'Footer Links',
      type: 'array',
      fieldset: 'footer',
      validation: (rule) => rule.required().min(1),
      of: [{ type: 'object', name: 'navLink', fields: linkFields, preview: { select: { title: 'label', subtitle: 'path' } } }],
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      description: 'Shown as icons in the footer. Leave empty to hide them.',
      type: 'array',
      fieldset: 'footer',
      of: [
        {
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: { list: [{ title: 'Instagram', value: 'instagram' }, { title: 'LinkedIn', value: 'linkedin' }] },
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'url', title: 'Link', type: 'url', validation: (rule) => rule.required() }),
            defineField({ name: 'label', title: 'Accessible name (EN)', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'labelAr', title: 'Accessible name (AR)', type: 'string', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'platform', subtitle: 'url' } },
        },
      ],
    }),
    ...bilingual('copyrightText', 'Copyright Line', 'footer', { description: 'Use {year} where the current year should appear.' }),
    ...bilingual('privacyLabel', 'Privacy Link', 'footer'),
    ...bilingual('termsLabel', 'Terms Link', 'footer'),
    ...bilingual('designCredit', 'Design Credit', 'footer', { required: false, description: 'Leave empty to hide.' }),

    ...bilingual('breadcrumbHomeLabel', 'Breadcrumb: Home', 'labels'),
    ...bilingual('breadcrumbProductsLabel', 'Breadcrumb: Products', 'labels'),
    ...bilingual('whatsappLabel', 'WhatsApp Button Name', 'labels', { description: 'Read out by screen readers.' }),
    ...bilingual('languageToggleLabel', 'Language Switch Name', 'labels', { description: 'Read out by screen readers.' }),
    ...bilingual('menuToggleLabel', 'Mobile Menu Button Name', 'labels', { description: 'Read out by screen readers.' }),
    ...bilingual('productsMenuToggleLabel', 'Products Dropdown Button Name', 'labels', { description: 'Read out by screen readers.' }),
  ],
  preview: { prepare: () => ({ title: 'Site Settings' }) },
});
