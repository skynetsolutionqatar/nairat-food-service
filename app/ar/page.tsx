import React from 'react';
import type { Metadata } from 'next';
import { Hero } from '@/components/modules/Hero';
import { Partners } from '@/components/modules/Partners';
import { WhoWeAre } from '@/components/modules/WhoWeAre';
import { Strengths } from '@/components/modules/Strengths';
import { Services } from '@/components/modules/Services';
import { Products } from '@/components/modules/Products';
import { SourcingMap } from '@/components/modules/SourcingMap';
import { QualityTimeline } from '@/components/modules/QualityTimeline';
import { Cta } from '@/components/modules/Cta';

export const generateMetadata = (): Promise<Metadata> => sanityPageMetadata('/ar');

import { getPartners, getHomePageContent } from '@/sanity/lib/data';
import { sanityPageMetadata } from '@/sanity/lib/seo';


export default async function ArabicHomePage() {
  const [featuredPartners, homeContent] = await Promise.all([
    getPartners(true),
    getHomePageContent(),
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      <Hero content={homeContent} />
      <Partners partners={featuredPartners} content={homeContent} />
      <WhoWeAre content={homeContent} />
      <Strengths content={homeContent} />
      <Services content={homeContent} />
      <Products content={homeContent} />
      <SourcingMap content={homeContent} />
      <QualityTimeline content={homeContent} />
      <Cta content={homeContent} />
    </div>
  );
}
