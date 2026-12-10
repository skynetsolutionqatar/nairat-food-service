'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { CtaButton } from '@/components/ui/CtaButton';
import { useLocale } from '@/context/LocaleContext';
import type { ServiceData } from '@/sanity/lib/data';

interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  imageUrl: string;
  features: string[];
  actionText: string;
  actionHref: string;
  isExternal?: boolean;
}

interface ServicesListProps {
  services: ServiceData[];
}

export function ServicesList({ services }: ServicesListProps): React.ReactNode {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const prefix = locale === 'ar' ? '/ar' : '';

  const activeServices: ServiceItem[] = services.map((service, index) => ({
    id: service.id,
    number: String(index + 1).padStart(2, '0'),
    title: locale === 'ar' && service.titleAr ? service.titleAr : service.title,
    description: locale === 'ar' && service.descriptionAr ? service.descriptionAr : service.description,
    imageUrl: service.imageUrl,
    features: service.features.map((feature) => (locale === 'ar' && feature.ar ? feature.ar : feature.en)),
    actionText: service.actionLabel[locale],
    actionHref: `${prefix}/contact?subject=${service.enquiryType}`,
  }));

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const cards = gsap.utils.toArray<HTMLElement>('.service-row-card');

      cards.forEach((card) => {
        if (!card) return;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        });

        tl.fromTo(
          card,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out' }
        ).fromTo(
          card.querySelectorAll('.service-card-item'),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out' },
          '-=0.3'
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="py-12 sm:py-16 lg:py-20 bg-[#F8FAF8] text-[#111814]">
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {activeServices.map((service, index) => (
          <article
            key={service.id}
            id={service.id}
            className="service-row-card rounded-3xl border border-neutral-200/90 bg-white shadow-xs hover:shadow-md transition-shadow duration-300 overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left Column: Card Image (5 cols) */}
              <div className="lg:col-span-5 relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto min-h-[260px] sm:min-h-[300px] lg:min-h-full overflow-hidden bg-neutral-100">
                <Image
                  src={service.imageUrl}
                  alt={service.title}
                  fill
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className="object-cover object-center transition-transform duration-700 ease-out"
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                {/* Floating Service Number Badge */}
                <div className="absolute top-4 start-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
                  <bdi dir="ltr" className="inline-flex items-center gap-2">
                    <span className="font-mono text-[#D4F056] font-bold">{service.number}</span>
                    <span className="text-white/80">/ 06</span>
                  </bdi>
                </div>
              </div>

              {/* Right Column: Heading & Content (7 cols) */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6 text-start">
                <div className="space-y-4">

                  {/* Card Title */}
                  <h2 className="service-card-item font-display font-semibold text-2xl sm:text-3xl tracking-[-0.025em] text-[#111814] leading-[1.2]">
                    {service.title}
                  </h2>

                  {/* Main Paragraph */}
                  <p className="service-card-item font-sans text-xs sm:text-[14px] 2xl:text-[15px] text-[#6B7280] leading-[1.6]">
                    {service.description}
                  </p>

                  {/* Key Features List */}
                  <ul className="service-card-item space-y-2 pt-2 border-t border-neutral-100">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] 2xl:text-sm text-[#6B7280] leading-[1.55]"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#168849] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action CTA Link */}
                <div className="service-card-item pt-2">
                  <CtaButton
                    href={service.actionHref}
                    text={service.actionText}
                    variant="primary"
                    target={service.isExternal || service.actionHref.startsWith('http') ? '_blank' : undefined}
                    rel={service.isExternal || service.actionHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
