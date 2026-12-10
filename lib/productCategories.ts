/** The four product category routes. The page content for each comes from Sanity. */
export const PRODUCT_CATEGORY_SLUGS = ['vegetables', 'fruits', 'leafy-herbs', 'specialty-gourmet'] as const;

export type ProductCategorySlug = (typeof PRODUCT_CATEGORY_SLUGS)[number];

export function isProductCategorySlug(slug: string): slug is ProductCategorySlug {
  return (PRODUCT_CATEGORY_SLUGS as readonly string[]).includes(slug);
}
