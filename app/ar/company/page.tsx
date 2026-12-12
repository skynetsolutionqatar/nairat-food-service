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
import { sanityPageMetadata } from '@/sanity/lib/seo';


export const generateMetadata = (): Promise<Metadata> => sanityPageMetadata('/ar/company');

export default async function ArabicCompanyPage() {
  const settings = await getSiteSettings();
  const [companyContent, homeContent] = await Promise.all([getCompanyPageContent(), getHomePageContent()]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={companyContent.bannerTitleAr}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.ar, href: '/ar' },
          { label: companyContent.bannerTitleAr },
        ]}
      />

      {/* 2. Delivering Freshness */}
      <CompanyDelivering content={companyContent} />

      {/* 3. Our Journey: Vision & Mission */}
      <CompanyVisionMission content={companyContent} />

      {/* 4. Leadership & CEO Message */}
      <CompanyCeoMessage content={companyContent} />

      {/* 5. Infrastructure & Operational Scale */}
      <CompanyInfrastructure content={companyContent} />

      {/* 5. Strategic Global Sourcing */}
      <CompanySourcing content={companyContent} />

      {/* 6. Our Team */}
      <CompanyTeam content={companyContent} />

      {/* 7. Quality & Food Safety */}
      <CompanyQuality content={companyContent} />

      {/* 8. Looking Ahead */}
      <CompanyLookingAhead content={companyContent} />

      {/* 9. Final CTA */}
      <Cta content={homeContent} />
    </div>
  );
}
