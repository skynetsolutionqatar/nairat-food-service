import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/ui/PageBanner';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Cta } from '@/components/modules/Cta';
import { PRODUCT_CATEGORY_SLUGS, isProductCategorySlug } from '@/lib/productCategories';
import { getProducts, getCategorySection, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { sanityPageMetadata } from '@/sanity/lib/seo';

interface PageProps {
  params: Promise<{ category: string }>;
}


export function generateStaticParams() {
  return PRODUCT_CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  if (!isProductCategorySlug(category)) notFound();
  return sanityPageMetadata(`/products/${category}`);
}

export default async function ProductCategoryPage({ params }: PageProps): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const { category } = await params;
  if (!isProductCategorySlug(category)) notFound();

  const [products, categorySection] = await Promise.all([
    getProducts(category),
    getCategorySection(category),
  ]);

  const displayCategoryTitle = categorySection.title;
  const categoryData = { slug: category, products };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner (Matches original clean style: title + breadcrumbs) */}
      <PageBanner
        title={displayCategoryTitle}
        description={categorySection.subtitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.en, href: '/' },
          { label: settings.breadcrumbs.products.en },
          { label: displayCategoryTitle },
        ]}
      />

      {/* 2. 4-in-a-Row Product Grid (Older clean layout) */}
      <ProductGrid category={categoryData} />

      {/* 3. Final Sourcing & Partner CTA */}
      <Cta content={homeContent} />
    </div>
  );
}
