'use client';

import React, { useRef } from 'react';
import { SectionEyebrow } from '@/components/ui/SectionEyebrow';
import { MapPin, Navigation, Clock, Warehouse, ShieldCheck } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { useLocale } from '@/context/LocaleContext';
import { CompanyProfile, companyProfile as defaultCompany } from '@/lib/config/company';
import type { ContactPageContent } from '@/sanity/lib/data';

interface ContactMapProps {
  company?: CompanyProfile;
  content: ContactPageContent;
}

export function ContactMap({ company, content }: ContactMapProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const profile = company || defaultCompany;

  const eyebrow = isAr
    ? content.facilityEyebrowAr
    : content.facilityEyebrow;
  const headline = isAr
    ? content.facilityTitleAr
    : content.facilityTitle;

  const badge1Label = isAr
    ? content.badgeLocationLabelAr
    : content.badgeLocationLabel;
  const badge1Value = isAr
    ? content.badgeLocationValueAr
    : content.badgeLocationValue;

  const badge2Label = isAr
    ? content.badgeCapacityLabelAr
    : content.badgeCapacityLabel;
  const badge2Value = isAr
    ? (content.badgeCapacityValueAr || `${(profile.warehouseArea || '5,000 م²').replace(/m²\b/, 'م²')} • 20 مبرداً`)
    : (content.badgeCapacityValue || `${profile.warehouseArea || '5,000 m²'} • 20 Chillers`);

  const badge3Label = isAr
    ? content.badgeOperationsLabelAr
    : content.badgeOperationsLabel;
  const badge3Value = isAr
    ? content.badgeOperationsValueAr
    : content.badgeOperationsValue;

  const badge4Label = isAr
    ? content.badgeComplianceLabelAr
    : content.badgeComplianceLabel;
  const badge4Value = isAr
    ? content.badgeComplianceValueAr
    : content.badgeComplianceValue;

  const googleMapsEmbedUrl =
    content.googleMapsEmbedUrl;

  const directionsUrl =
    content.directionsUrl;

  const facilityCardTitle = isAr
    ? content.facilityCardTitleAr
    : content.facilityCardTitle;

  const facilityCardAddress = isAr
    ? content.facilityCardAddressAr
    : content.facilityCardAddress;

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
        '.map-anim-header',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      ).fromTo(
        '.map-container-card',
        { opacity: 0, y: 18, scale: 0.99 },
        { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: 'power3.out' },
        '-=0.25'
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="warehouse-location"
      ref={sectionRef}
      className="py-14 sm:py-18 lg:py-20 bg-[#F4F8F5] text-[#111814] border-t border-neutral-200/80"
    >
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Header */}
        <div className="map-anim-header space-y-3">
          <SectionEyebrow title={eyebrow} />

          <h2 className="font-display type-h2 font-semibold text-[#111814] text-start leading-[1.12]">
            {headline}
          </h2>
        </div>

        {/* Map Container with Details Overlay */}
        <div className="map-container-card rounded-3xl overflow-hidden bg-white border border-neutral-200/90 shadow-sm relative">
          {/* Top Facility Summary Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 sm:p-6 bg-[#F8FAF8] border-b border-neutral-200/80 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#168849]/10 text-[#168849] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-[#6B7280] block">
                  {badge1Label}
                </span>
                <span className="font-semibold text-[#111814]">
                  {badge1Value}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#168849]/10 text-[#168849] flex items-center justify-center shrink-0">
                <Warehouse className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-[#6B7280] block">
                  {badge2Label}
                </span>
                <span className="font-semibold text-[#111814]">
                  {badge2Value}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#168849]/10 text-[#168849] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-[#6B7280] block">
                  {badge3Label}
                </span>
                <span className="font-semibold text-[#111814]">
                  {badge3Value}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#168849]/10 text-[#168849] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-[#6B7280] block">
                  {badge4Label}
                </span>
                <span className="font-semibold text-[#111814]">
                  {badge4Value}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Google Map Embed */}
          <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px]">
            <iframe
              title={
                isAr
                  ? 'موقع مستودع نيرات للأغذية المركزي بالدوحة'
                  : 'Nairat Food Central Warehouse Location Doha Qatar'
              }
              src={googleMapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full filter saturate-95 contrast-105"
            />

            {/* Float Navigation Card */}
            <div className="absolute bottom-4 start-4 end-4 sm:hidden p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-neutral-200 shadow-md flex items-center justify-between gap-4">
              <div>
                <span className="font-display font-bold text-sm text-[#111814] block">
                  {facilityCardTitle}
                </span>
                <span className="font-sans text-xs text-[#6B7280] block">
                  {facilityCardAddress}
                </span>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#168849] hover:bg-[#12723c] text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
              >
                <Navigation className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{isAr ? 'الاتجاهات' : 'Directions'}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
