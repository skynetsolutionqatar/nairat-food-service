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
  const arabicTitle = categorySection.titleAr;
  const arabicDesc = categorySection.descriptionAr || undefined;

  return withPageAddress(`/ar/products/${category}`, {
    title: `${arabicTitle} — نيرات للخدمات الغذائية قطر`,
    description: `توريد تجاري عالي الجودة ويتم التحكم في درجة حرارته لـ ${arabicTitle} في جميع أنحاء قطر.`,
    openGraph: {
      title: `${arabicTitle} — نيرات للخدمات الغذائية`,
      description: arabicDesc,
      url: `https://nairatfoodservices.com/ar/products/${category}`,
      siteName: 'نيرات للخدمات الغذائية',
      locale: 'ar_QA',
      type: 'website',
    },
  });
}

export default async function ArabicProductCategoryPage({ params }: PageProps): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const { category } = await params;
  if (!isProductCategorySlug(category)) notFound();

  const [products, categorySection] = await Promise.all([
    getProducts(category),
    getCategorySection(category),
  ]);

  const arabicCategoryTitle = categorySection.titleAr;
  const categoryData = { slug: category, products };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner (Matches original clean style: title + breadcrumbs) */}
      <PageBanner
        title={arabicCategoryTitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.ar, href: '/ar' },
          { label: settings.breadcrumbs.products.ar },
          { label: arabicCategoryTitle },
        ]}
      />

      {/* 2. 4-in-a-Row Product Grid (Older clean layout) */}
      <ProductGrid category={categoryData} />

      {/* 3. Final Sourcing & Partner CTA */}
      <Cta content={homeContent} />
    </div>
  );
}
