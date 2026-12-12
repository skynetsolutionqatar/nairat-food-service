import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { ServicesList } from '@/components/services/ServicesList';
import { Cta } from '@/components/modules/Cta';
import { getServices, getServicesPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';


export const metadata: Metadata = withPageAddress('/services', {
  title: 'Our Services — Nairat Food Services Qatar',
  description:
    'Comprehensive fresh fruit and vegetable distribution, grower consignment partnerships, and retail store services across Qatar. Daily delivery to hypermarkets, supermarkets, and Talabat Mart.',
  openGraph: {
    title: 'Our Services — Nairat Food Services Qatar',
    description:
      'Daily retail and wholesale fresh fruit and vegetable distribution, grower trade partnerships, and direct consumer retail in Qatar.',
    url: 'https://nairatfoodservices.com/services',
    siteName: 'Nairat Food Services',
    locale: 'en_US',
    type: 'website',
  },
});

export default async function ServicesPage(): Promise<React.ReactNode> {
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
        title={servicesContent.bannerTitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.en, href: '/' },
          { label: servicesContent.bannerTitle },
        ]}
      />

      {/* 2. Horizontal Service Cards */}
      <ServicesList services={services} />

      {/* 3. Global CTA Module */}
      <Cta content={homeContent} />
    </div>
  );
}
