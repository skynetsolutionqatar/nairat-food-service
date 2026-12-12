import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/ui/PageBanner';
import { ContactSection } from '@/components/contact/ContactSection';
import { ContactMap } from '@/components/contact/ContactMap';
import { Cta } from '@/components/modules/Cta';
import { getCompanyProfile, getContactPageContent, getHomePageContent } from '@/sanity/lib/data';
import { getSiteSettings } from '@/sanity/lib/siteSettings';
import { withPageAddress } from '@/lib/pageMetadata';


export const metadata: Metadata = withPageAddress('/ar/contact', {
  title: 'اتصل بنا — نيرات للخدمات الغذائية قطر',
  description:
    'تواصل مع نيرات للخدمات الغذائية في الدوحة، قطر. قنوات اتصال مباشرة للاستفسارات عن منتجات الجملة، وشراكات التجزئة، وشحنات المزارعين، وتوزيع المنشأة.',
  openGraph: {
    title: 'اتصل بنا — نيرات للخدمات الغذائية قطر',
    description:
      'تواصل مع شبكة توزيع المنتجات الطازجة لدينا في قطر. تقع المنشأة في شارع 37، المنطقة الصناعية، الدوحة.',
    url: 'https://nairatfoodservices.com/ar/contact',
    siteName: 'نيرات للخدمات الغذائية',
    locale: 'ar_QA',
    type: 'website',
  },
});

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
