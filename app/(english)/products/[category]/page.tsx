import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/ui/PageBanner';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Cta } from '@/components/modules/Cta';
import { PRODUCT_CATEGORY_SLUGS, isProductCategorySlug } from '@/lib/productCategories';
import { getProducts, getCategorySection, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';

interface PageProps {
  params: Promise<{ category: string }>;
}


export function generateStaticParams() {
  return PRODUCT_CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  if (!isProductCategorySlug(category)) notFound();

  const categorySection = await getCategorySection(category);
  const displayTitle = categorySection.title;
  const displayDesc = categorySection.description || undefined;

  return withPageAddress(`/products/${category}`, {
    title: `${displayTitle} — Nairat Food Services Qatar`,
    description: displayDesc,
    openGraph: {
      title: `${displayTitle} — Nairat Food Services Qatar`,
      description: displayDesc,
      url: `https://nairatfoodservices.com/products/${category}`,
      siteName: 'Nairat Food Services',
      locale: 'en_US',
      type: 'website',
    },
  });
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
