'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP } from '@/lib/gsap';
import { SectionEyebrow } from '@/components/ui/SectionEyebrow';
import { useLocale } from '@/context/LocaleContext';

import { partnerLogos, PartnerItem } from '@/data/partners';

import type { PartnersPageContent } from '@/sanity/lib/data';

const retailPartners = partnerLogos.filter((partner) => partner.id !== 'mahaseel');

// Logos ship with very different aspect ratios (and some have built-in padding), so a
// single box makes square/portrait marks look tiny next to wide wordmarks. Each box is
// sized so the visible mark lands at roughly the same height as the wide logos.
const WIDE_BOX = 'h-9 sm:h-10 w-28 sm:w-36';
const LOGO_BOXES: Array<[RegExp, string]> = [
  [/abc/i, 'h-[72px] sm:h-[88px] w-[72px] sm:w-[88px]'],
  [/safari/i, 'h-[56px] sm:h-16 w-20 sm:w-24'],
  [/rawabi/i, 'h-12 sm:h-[52px] w-12 sm:w-[52px]'],
  [/grand/i, 'h-10 sm:h-12 w-20 sm:w-[90px]'],
  [/saudia/i, 'h-16 sm:h-[76px] w-16 sm:w-[76px]'],
];

function logoBoxClass(partner: { id?: string; name?: string }): string {
  const key = `${partner.id ?? ''} ${partner.name ?? ''}`;
  return LOGO_BOXES.find(([re]) => re.test(key))?.[1] ?? WIDE_BOX;
}

interface PartnerRetailProps {
  partners?: PartnerItem[];
  content?: PartnersPageContent;
}

export function PartnerRetail({ partners, content }: PartnerRetailProps = {}): React.ReactNode {
  const activePartners = (content?.retailPartners && content.retailPartners.length > 0)
    ? content.retailPartners
    : (partners && partners.length > 0
      ? partners.filter((p) => p.id !== 'mahaseel')
      : retailPartners);

  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isAr = locale === 'ar';

  const eyebrow = isAr
    ? (content?.retailEyebrowAr || 'شركاؤنا في التجزئة')
    : (content?.retailEyebrow || 'OUR RETAIL PARTNERS');
  const renderHeadline = () => {
    if (!isAr) {
      const text = content?.retailTitle || "Trusted Daily Supplier to Qatar's Leading Retail Groups";
      if (text.includes("Qatar's Leading Retail Groups") || text.includes("Qatar’s Leading Retail Groups")) {
        return (
          <>
            Trusted Daily Supplier to <br />
            <span className="text-[#168849]">Qatar&apos;s Leading Retail Groups</span>
          </>
        );
      }
      return text;
    } else {
      const text = content?.retailTitleAr || 'المورد اليومي الموثوق به لمجموعات التجزئة الرائدة في قطر';
      if (text.includes('لمجموعات التجزئة الرائدة في قطر')) {
        return (
          <>
            المورد اليومي الموثوق به <br />
            <span className="text-[#168849]">لمجموعات التجزئة الرائدة في قطر</span>
          </>
        );
      }
      return text;
    }
  };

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
        defaults: { ease: 'power2.out' },
      });

      tl.fromTo(
        '.retail-header-item',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.42 }
      ).fromTo(
        '.retail-grid-container',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45 },
        '-=0.25'
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="retail-partners"
      ref={sectionRef}
      className="py-14 sm:py-18 lg:py-20 bg-white text-[#111814]"
    >
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="retail-header-item space-y-3 text-start">
          <SectionEyebrow title={eyebrow} />

          <h2 className="font-display type-h2 font-semibold text-[#111814] text-start leading-[1.12]">
            {renderHeadline()}
          </h2>
        </div>

        {/* 4-Column Partner Logo Grid */}
        <div className="retail-grid-container flex flex-wrap justify-center gap-4 sm:gap-6">
          {activePartners.map((partner, index) => {
            const partnerName = isAr && partner.nameAr ? partner.nameAr : partner.name;
            return (
              <div
                key={partner.id || partner.name || index}
                className="retail-partner-card basis-[calc((100%-1rem)/2)] sm:basis-[calc((100%-3rem)/3)] lg:basis-[calc((100%-4.5rem)/4)] group p-5 sm:p-6 rounded-2xl bg-[#F8FAF8] border border-neutral-200/90 shadow-2xs hover:shadow-md hover:border-[#168849]/50 hover:bg-white transition-all duration-300 flex items-center justify-center text-center min-h-[110px] sm:min-h-[125px]"
              >
                <div className={`relative flex items-center justify-center ${logoBoxClass(partner)}`}>
                  <Image
                    src={partner.image}
                    alt={`${partnerName} logo`}
                    fill
                    sizes="(max-width: 640px) 100px, 150px"
                    className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
