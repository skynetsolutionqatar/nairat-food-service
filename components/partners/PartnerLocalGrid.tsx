'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { SectionEyebrow } from '@/components/ui/SectionEyebrow';
import { useLocale } from '@/context/LocaleContext';

import type { PartnersPageContent } from '@/sanity/lib/data';

interface PartnerLocalGridProps {
  content?: PartnersPageContent;
}

export function PartnerLocalGrid({ content }: PartnerLocalGridProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isAr = locale === 'ar';

  const eyebrow = isAr
    ? (content?.localEyebrowAr || 'تحالف زراعي محلي')
    : (content?.localEyebrow || 'LOCAL AGRICULTURAL ALLIANCE');
  const headline = isAr
    ? (content?.localTitleAr || 'ربط المزارع القطرية بالسوق')
    : (content?.localTitle || 'Connecting Qatari Farms to the Market');
  const narrative = isAr
    ? (content?.localNarrativeAr || 'شراكات محلية استراتيجية مع محاصيل، لربط المزارع القطرية بالسوق مع إمداد موسمي مزروع في قطر. نحن نجمع المنتجات الطازجة مباشرة من البيوت المحمية والمزارع المحلية، ونوفر توزيعاً عبر سلسلة التبريد إلى السوبرماركت التجارية في جميع أنحاء قطر.')
    : (content?.localNarrative || 'Strategic local partnerships with Mahaseel, connecting Qatari farms to the market with Qatari-grown seasonal supply. We aggregate fresh fruit and vegetables directly from local greenhouses and farms, providing cold-chain distribution into commercial supermarkets across Qatar.');
  const tag1 = isAr
    ? (content?.localTag1Ar || 'إمداد موسمي مزروع في قطر')
    : (content?.localTag1 || 'Qatari-Grown Seasonal Supply');
  const tag2 = isAr
    ? (content?.localTag2Ar || 'توزيع مباشر من المزرعة إلى الرف')
    : (content?.localTag2 || 'Direct Farm-to-Shelf Distribution');
  const tag3 = isAr
    ? (content?.localTag3Ar || 'دعم الأمن الغذائي الوطني')
    : (content?.localTag3 || 'Supporting National Food Security');

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          once: true,
        },
      });

      tl.fromTo(
        '.local-anim-item',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="local-partnership"
      ref={sectionRef}
      className="py-14 sm:py-18 lg:py-20 bg-[#F4F8F5] text-[#111814] border-y border-[#E3EBE5]/70"
    >
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="local-anim-item rounded-3xl bg-white p-7 sm:p-10 border border-neutral-200/90 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Mahaseel Logo Showcase (4 cols) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 sm:p-8 rounded-2xl bg-[#F8FAF8] border border-neutral-200/80">
              <div className="relative h-16 sm:h-20 w-44 sm:w-52 flex items-center justify-center">
                <Image
                  src={content?.localPartnerImageUrl || '/partners/mahaseel.png'}
                  alt={isAr ? 'شركة محاصيل للخدمات الزراعية قطر' : 'Mahaseel Agricultural Services Company Qatar'}
                  fill
                  className="object-contain"
                  sizes="210px"
                />
              </div>
              <span className="font-mono text-xs font-bold text-[#168849] uppercase tracking-wider mt-3">
                {isAr
                  ? (content?.localBadgeAr || 'شريك محلي استراتيجي')
                  : (content?.localBadge || 'Strategic Local Partner')}
              </span>
            </div>

            {/* Right Column: Heading & Content (8 cols) */}
            <div className="lg:col-span-8 space-y-4 text-start">
              <SectionEyebrow title={eyebrow} />

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111814] tracking-tight">
                {headline}
              </h3>

              <p className="font-sans text-xs sm:text-[14px] 2xl:text-[15px] text-[#6B7280] leading-[1.6]">
                {narrative}
              </p>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-semibold text-[#111814]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#168849]" />
                  <span>{tag1}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#168849]" />
                  <span>{tag2}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#168849]" />
                  <span>{tag3}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
