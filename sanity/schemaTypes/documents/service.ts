import { defineArrayMember, defineField, defineType } from 'sanity';

export const service = defineType({
  name: 'service',
  title: 'Commercial Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service Title (English)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'titleAr',
      title: 'Service Title (Arabic)',
      type: 'string',
      description: 'Arabic service title (recommended for Arabic site)',
      validation: (rule) => rule.warning('Arabic service title is recommended for Arabic localization'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Detailed Narrative (English)',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'descriptionAr',
      title: 'Detailed Narrative (Arabic)',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'features',
      title: 'Key Operational Features',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'en',
              title: 'Feature (English)',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'ar',
              title: 'Feature (Arabic)',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: 'en',
              subtitle: 'ar',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'actionLabel',
      title: 'Button Label (EN)',
      description: 'Text on the card button, for example "Enquire for Retail Supply".',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'actionLabelAr',
      title: 'Button Label (AR)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'enquiryType',
      title: 'Enquiry Type',
      description: 'The button opens the contact page with this enquiry type.',
      type: 'string',
      options: {
        list: [
          { title: 'Global sourcing', value: 'sourcing' },
          { title: 'Retail', value: 'retail' },
          { title: 'Wholesale and foodservice', value: 'wholesale' },
          { title: 'Quick-commerce', value: 'qcommerce' },
          { title: 'Storage and logistics', value: 'logistics' },
          { title: 'Local farms', value: 'local-farms' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Service Showcase Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Sort Order',
      type: 'number',
      initialValue: 0,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'image',
    },
  },
  orderings: [
    {
      title: 'Sort Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
});
