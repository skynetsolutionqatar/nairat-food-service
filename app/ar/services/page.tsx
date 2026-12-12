import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { ServicesList } from '@/components/services/ServicesList';
import { Cta } from '@/components/modules/Cta';
import { getServices, getServicesPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';


export const metadata: Metadata = withPageAddress('/ar/services', {
  title: 'خدماتنا — نيرات للخدمات الغذائية قطر',
  description:
    'توزيع شامل للمنتجات الطازجة، وشراكات شحنات الأمانة للمزارعين، وخدمات متاجر التجزئة في جميع أنحاء قطر. توصيل يومي إلى الهايبرماركت والسوبرماركت وطلبات مارت.',
  openGraph: {
    title: 'خدماتنا — نيرات للخدمات الغذائية قطر',
    description:
      'توزيع المنتجات الطازجة يومياً بالتجزئة والجملة، وشراكات تجارة المزارعين، وتجزئة المستهلك المباشرة في قطر.',
    url: 'https://nairatfoodservices.com/ar/services',
    siteName: 'نيرات للخدمات الغذائية',
    locale: 'ar_QA',
    type: 'website',
  },
});

export default async function ArabicServicesPage(): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const [services, servicesContent] = await Promise.all([
    getServices(),
    getServicesPageContent(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={servicesContent.bannerTitleAr}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.ar, href: '/ar' },
          { label: servicesContent.bannerTitleAr },
        ]}
      />

      {/* 2. Horizontal Service Cards */}
      <ServicesList services={services} />

      {/* 3. Global CTA Module */}
      <Cta content={homeContent} />
    </div>
  );
}
