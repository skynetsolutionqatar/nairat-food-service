'use client';

import React, { useMemo, useRef } from 'react';
import { CategoryRail } from '@/components/products/CategoryRail';
import { MarkedText } from '@/components/ui/Highlight';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/lib/utils';
import { useLocale } from '@/context/LocaleContext';
import type { ProductRail } from '@/lib/contentTypes';
import { groupIntoSlides } from '@/lib/homeProductSlides';
import { useAutoRotate } from '@/lib/useAutoRotate';
import { useSectionReveal } from '@/lib/useSectionReveal';
import { useSwipe } from '@/lib/useSwipe';
import type { HomePageContent } from '@/sanity/lib/data';

const highlightPhrases = ['Around the World.', 'جميع أنحاء العالم.'];
const ROTATE_INTERVAL_MS = 5500;

interface SlidePagerProps {
  slides: ProductRail[][];
  activeIndex: number;
  onSelect: (index: number) => void;
}

function slideName(slide: ProductRail[], locale: 'en' | 'ar'): string {
  return slide.map((rail) => rail.label[locale]).join(locale === 'ar' ? ' و' : ' and ');
}

function SlidePager({ slides, activeIndex, onSelect }: SlidePagerProps) {
  const { locale } = useLocale();

  return (
    <div className="product-header-item flex justify-center gap-1 mb-4 sm:mb-8">
      {slides.map((slide, index) => (
        <button
          key={slide[0].slug}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={slideName(slide, locale)}
          aria-pressed={index === activeIndex}
          className="grid place-items-center w-11 h-11 cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-nairat-green-deep"
        >
          <span
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              index === activeIndex ? 'w-8 bg-nairat-green' : 'w-2 bg-ink/30'
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function Products({ content }: { content: HomePageContent }) {
  const containerRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const slides = useMemo(() => groupIntoSlides(content.productRails), [content.productRails]);
  const { index, goTo, setPaused } = useAutoRotate({
    count: slides.length,
    intervalMs: ROTATE_INTERVAL_MS,
    containerRef,
  });

  // Swiping towards the reading direction's end shows the next slide.
  const slideCount = slides.length;
  const swipeHandlers = useSwipe((direction) => {
    const step = (direction === -1) === !isAr ? 1 : -1;
    goTo((current) => (current + step + slideCount) % slideCount);
  });

  const eyebrow = (isAr ? content.productsEyebrowAr : content.productsEyebrow) || (isAr ? 'منتجاتنا' : 'OUR PRODUCTS');
  const title =
    (isAr ? content.productsTitleAr : content.productsTitle) ||
    (isAr ? 'نضارة، تم توريدها من جميع أنحاء العالم.' : 'Freshness, Sourced from Around the World.');

  useSectionReveal(containerRef, ['.product-header-item', '.product-rail-item']);

  return (
    <section id="products" ref={containerRef} className="scroll-mt-24 sm:scroll-mt-28 pt-12 sm:pt-16 lg:pt-24 bg-white overflow-hidden">
      <SectionHeading
        align="center"
        eyebrow={eyebrow}
        title={<MarkedText text={title} phrase={highlightPhrases} />}
        itemClassName="product-header-item"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 mb-4 sm:mb-6"
      />

      <SlidePager slides={slides} activeIndex={index} onSelect={goTo} />

      {/* Rotation pauses while the pointer or keyboard focus is on the rails; touch devices can swipe */}
      {/* All slides share one grid cell, so they crossfade with their photos already loaded */}
      <div
        className="grid"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        {...swipeHandlers}
      >
        {slides.map((slide, slideIndex) => (
          <div
            key={slide[0].slug}
            inert={slideIndex !== index}
            className={cn(
              '[grid-area:1/1] min-w-0 transition-[opacity,visibility] duration-700 ease-in-out motion-reduce:transition-none',
              slideIndex === index ? 'visible opacity-100' : 'invisible opacity-0'
            )}
          >
            {slide.map((rail) => (
              <CategoryRail key={rail.slug} rail={rail} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
