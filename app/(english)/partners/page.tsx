import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { PartnerRetail } from '@/components/partners/PartnerRetail';
import { PartnerLocalGrid } from '@/components/partners/PartnerLocalGrid';
import { PartnerCountryGrid } from '@/components/partners/PartnerCountryGrid';
import { Cta } from '@/components/modules/Cta';
import { getPartners, getPartnersPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';


export const metadata: Metadata = withPageAddress('/partners', {
  title: 'Partners — Nairat Food Services Qatar',
  description:
    'Trusted daily fresh fruit and vegetable supplier to Qatar’s leading retail groups (Al Meera, LuLu, Carrefour, Safari, Grand Mall, Rawabi, Saudia, ABC Fresh) and Talabat Mart, strategic partner to Mahaseel for local Qatari farms, and global sourcing alliances.',
  openGraph: {
    title: 'Partners — Nairat Food Services Qatar',
    description:
      'Connecting global orchards and local Qatari farms to premier hypermarkets and digital grocery platforms with dependable cold-chain distribution.',
    url: 'https://nairatfoodservices.com/partners',
    siteName: 'Nairat Food Services',
    locale: 'en_US',
    type: 'website',
  },
});

export default async function PartnersPage(): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const [partners, partnersContent] = await Promise.all([getPartners(), getPartnersPageContent()]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={partnersContent.bannerTitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.en, href: '/' },
          { label: partnersContent.bannerTitle },
        ]}
      />

      {/* 2. Retail & Online Grocery Groups Logo Grid */}
      <PartnerRetail partners={partners} content={partnersContent} />

      {/* 3. Strategic Local Agriculture: Mahaseel Partnership */}
      <PartnerLocalGrid content={partnersContent} />

      {/* 4. Global Sourcing Countries with Country Flags/Logos */}
      <PartnerCountryGrid content={partnersContent} />

      {/* 5. Global Contact & Enquiry Module */}
      <Cta content={homeContent} />
    </div>
  );
}
