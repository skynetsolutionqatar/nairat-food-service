'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { Globe, Refrigerator, Truck, Warehouse, type LucideIcon } from 'lucide-react';
import { CountUp } from '@/components/ui/CountUp';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { MarkedText } from '@/components/ui/Highlight';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLocale } from '@/context/LocaleContext';
import type { StrengthCardContent } from '@/lib/contentTypes';
import { useSectionReveal } from '@/lib/useSectionReveal';
import type { HomePageContent } from '@/sanity/lib/data';

interface StrengthsProps {
  content: HomePageContent;
}

const STRENGTH_ICONS: Record<StrengthCardContent['id'], LucideIcon> = {
  'chiller-rooms': Refrigerator,
  warehouse: Warehouse,
  fleet: Truck,
  'sourced-origin': Globe,
};

const copy = {
  en: {
    eyebrow: 'WHY CHOOSE US',
    title: 'Built for Freshness. Ready to Deliver.',
    highlight: 'Freshness.',
    lead: 'From global sourcing to last-mile delivery, our integrated supply chain is designed to protect quality and deliver fresh fruit and vegetables reliably across Qatar.',
    photoAlt: 'Refrigerated delivery truck loading at the Nairat warehouse in Doha',
  },
  ar: {
    eyebrow: 'لماذا تختار نيرات',
    title: 'صُممت من أجل النضارة. جاهزون للتوصيل.',
    highlight: 'النضارة.',
    lead: 'من التوريد العالمي إلى التوصيل في المرحلة الأخيرة، صُممت سلسلة التوريد المتكاملة لدينا لحماية الجودة وتوصيل المنتجات الطازجة بموثوقية في جميع أنحاء قطر.',
    photoAlt: 'شاحنة توصيل مبردة أثناء التحميل في مستودع نيرات بالدوحة',
  },
};

function StrengthCard({ card }: { card: StrengthCardContent }) {
  const { locale } = useLocale();
  const Icon = STRENGTH_ICONS[card.id];

  return (
    <FeatureCard className="strength-card-item items-center text-center">
      <Icon className="w-11 h-11 text-nairat-green" strokeWidth={1.6} aria-hidden="true" />
      <p className="font-sans font-bold text-[40px] leading-none tracking-[-0.02em] tabular-nums">
        <CountUp value={card.figure[locale]} />
      </p>
      <h3 className="font-sans font-bold text-[17px] leading-[1.35]">
        <MarkedText text={card.title[locale]} phrase={card.highlight[locale]} />
      </h3>
      <p className="font-sans text-sm leading-[1.6] text-ink-muted">{card.description[locale]}</p>
    </FeatureCard>
  );
}

export function Strengths({ content }: StrengthsProps) {
  const containerRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const text = copy[locale];
  const eyebrow = (locale === 'ar' ? content.strengthsEyebrowAr : content.strengthsEyebrow) || text.eyebrow;
  const lead = (locale === 'ar' ? content.strengthsLeadAr : content.strengthsLead) || text.lead;
  const title = (locale === 'ar' ? content.strengthsTitleAr : content.strengthsTitle) || text.title;

  useSectionReveal(containerRef, ['.strength-header-item', '.strength-card-item']);

  return (
    <section id="strengths" ref={containerRef} className="scroll-mt-24 sm:scroll-mt-28 section-pad bg-surface-alt">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-12">
        <SectionHeading
          align="center"
          eyebrow={eyebrow}
          title={<MarkedText text={title} phrase={text.highlight} />}
          lead={lead}
          itemClassName="strength-header-item"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {content.strengthsCards.map((card) => (
            <StrengthCard key={card.id} card={card} />
          ))}
        </div>

        <div className="strength-card-item relative h-[260px] sm:h-[420px] rounded-panel overflow-hidden bg-leaf">
          <Image
            src={content.strengthsImageUrl}
            alt={text.photoAlt}
            fill
            sizes="(max-width: 1248px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
