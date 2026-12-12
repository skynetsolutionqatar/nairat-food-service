import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { CompanyDelivering } from '@/components/company/CompanyDelivering';
import { CompanyVisionMission } from '@/components/company/CompanyVisionMission';
import { CompanyCeoMessage } from '@/components/company/CompanyCeoMessage';
import { CompanyInfrastructure } from '@/components/company/CompanyInfrastructure';
import { CompanySourcing } from '@/components/company/CompanySourcing';
import { CompanyTeam } from '@/components/company/CompanyTeam';
import { CompanyQuality } from '@/components/company/CompanyQuality';
import { CompanyLookingAhead } from '@/components/company/CompanyLookingAhead';
import { Cta } from '@/components/modules/Cta';
import { getCompanyPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';
import { CompanyProfileDownload } from '@/components/company/CompanyProfileDownload';


export const metadata: Metadata = withPageAddress('/company', {
  title: 'Company — Nairat Food Services Qatar',
  description:
    'Discover Nairat Food Services: one of Qatar’s leading fresh fruit and vegetable partners since 2020. 5,000 m² cold-chain warehouse, 20 chiller rooms, 40+ refrigerated vehicles, and ISO 22000 / HACCP certified food safety.',
  openGraph: {
    title: 'About Nairat Food Services — Fresh Fruit and Vegetable Partner for Qatar',
    description:
      'From global sourcing to local cold-chain delivery, Nairat Food connects the world’s finest fresh fruit and vegetables with customers across Qatar.',
    url: 'https://nairatfoodservices.com/company',
    siteName: 'Nairat Food Services',
    locale: 'en_US',
    type: 'website',
  },
});

export default async function CompanyPage() {
  const settings = await getSiteSettings();
  const [companyContent, homeContent] = await Promise.all([getCompanyPageContent(), getHomePageContent()]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={companyContent.bannerTitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.en, href: '/' },
          { label: companyContent.bannerTitle },
        ]}
      />

      {/* 2. Delivering Freshness (Image on Left, Narrative + Commitment Box on Right) */}
      <CompanyDelivering content={companyContent} />

      {/* 3. Our Journey: Vision & Mission (Narrative on Left, Yellow-Badged Cards on Right) */}
      <CompanyVisionMission content={companyContent} />

      {/* 4. Leadership & CEO Message */}
      <CompanyCeoMessage content={companyContent} />

      {/* 5. Infrastructure & Operational Scale (Full-Bleed Solid Green Section) */}
      <CompanyInfrastructure content={companyContent} />

      {/* 5. Strategic Global Sourcing (Narrative on Left, Yellow-Badged Cards on Right) */}
      <CompanySourcing content={companyContent} />

      {/* 6. Our Team (Dedicated Team Showcase & Growth to 200+) */}
      <CompanyTeam content={companyContent} />

      {/* 7. Quality & Food Safety (Feature Card: Image on Left, Content & Certs on Right) */}
      <CompanyQuality content={companyContent} />

      {/* 8. Looking Ahead (Feature Card: Content & Ambition on Left, Image on Right) */}
      <CompanyLookingAhead content={companyContent} />

      <CompanyProfileDownload download={companyContent.profileDownload} />

      {/* 9. Final CTA (Home Page Parallax Banner & Drawer Form) */}
      <Cta content={homeContent} />
    </div>
  );
}
