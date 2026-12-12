import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { QualitySourcingPhilosophy } from '@/components/quality/QualitySourcingPhilosophy';
import { QualityFoodSafety } from '@/components/quality/QualityFoodSafety';
import { QualityTeamInspection } from '@/components/quality/QualityTeamInspection';
import { QualitySupplyChain } from '@/components/quality/QualitySupplyChain';
import { Cta } from '@/components/modules/Cta';
import { getQualityCertificates, getQualityPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { sanityPageMetadata } from '@/sanity/lib/seo';


export const generateMetadata = (): Promise<Metadata> => sanityPageMetadata('/quality');

export default async function QualityPage(): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const [certs, qualityContent] = await Promise.all([
    getQualityCertificates(),
    getQualityPageContent(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={qualityContent.bannerTitle}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.en, href: '/' },
          { label: qualityContent.bannerTitle },
        ]}
      />

      {/* 2. Our Sourcing Philosophy (Fresh Fruit and Vegetables, Sourced Responsibly & 3 Pillars) */}
      <QualitySourcingPhilosophy content={qualityContent} />

      {/* 3. Quality & Food Safety (HACCP & ISO 22000:2018 Certificates) */}
      <QualityFoodSafety certs={certs} content={qualityContent} />

      {/* 4. Dedicated QA Team & Pre-Shipment Inspection */}
      <QualityTeamInspection content={qualityContent} />

      {/* 5. Controls at Every Step (5-Step Operational Controls) */}
      <QualitySupplyChain content={qualityContent} />

      {/* 6. Global Contact & Enquiry Module */}
      <Cta content={homeContent} />
    </div>
  );
}
