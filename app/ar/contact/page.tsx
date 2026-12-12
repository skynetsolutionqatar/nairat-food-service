import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { ContactSection } from '@/components/contact/ContactSection';
import { ContactMap } from '@/components/contact/ContactMap';
import { Cta } from '@/components/modules/Cta';
import { getCompanyProfile, getContactPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { sanityPageMetadata } from '@/sanity/lib/seo';


export const generateMetadata = (): Promise<Metadata> => sanityPageMetadata('/ar/contact');

export default async function ArabicContactPage(): Promise<React.ReactNode> {
  const settings = await getSiteSettings();
  const homeContent = await getHomePageContent();
  const [company, contactContent] = await Promise.all([
    getCompanyProfile(),
    getContactPageContent(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header Banner */}
      <PageBanner
        title={contactContent.bannerTitleAr}
        breadcrumbs={[
          { label: settings.breadcrumbs.home.ar, href: '/ar' },
          { label: contactContent.bannerTitleAr },
        ]}
      />

      {/* 2. Contact Section: Two-Column Info Cards & Form */}
      <ContactSection company={company} content={contactContent} />

      {/* 3. Warehouse Location Map */}
      <ContactMap company={company} content={contactContent} />

      {/* 4. Global Contact & Enquiry Module */}
      <Cta content={homeContent} />
    </div>
  );
}
