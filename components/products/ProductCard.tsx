'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ProductItem } from '@/lib/contentTypes';
import { useLocale } from '@/context/LocaleContext';

interface ProductCardProps {
  product: ProductItem;
  categorySlug?: string;
}

export function ProductCard({ product }: ProductCardProps) {
  const { locale, settings } = useLocale();
  const contactHref = locale === 'ar' ? '/ar/contact' : '/contact';
  const displayName = locale === 'ar' && product.nameAr ? product.nameAr : product.name;
  const description = locale === 'ar' ? product.descriptionAr : product.description;

  return (
    <Link
      href={contactHref}
      className="group relative block cursor-pointer aspect-3/4 sm:aspect-4/3 w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/80 shadow-xs hover:shadow-xl transition-[box-shadow,scale] duration-300 active:scale-[0.985] focus:outline-none focus-visible:ring-4 focus-visible:ring-nairat-green/50 motion-reduce:active:scale-100"
    >
      {/* Product Image */}
      <Image
        src={product.imageUrl}
        alt={`${displayName} - Nairat Food Services`}
        fill
        sizes="(max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-focus:scale-105 motion-reduce:transform-none"
      />

      {/* Gradient Overlay for Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
      <div className="absolute inset-0 bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100" />

      {/* Says the card leads to the contact page: on hover or focus, always shown on touch screens */}
      <span className="absolute end-2 top-2 sm:end-3 sm:top-3 flex items-center gap-1 rounded-full bg-white/85 backdrop-blur-md px-2.5 py-1.5 sm:px-3 font-sans text-[11px] sm:text-xs font-semibold text-nairat-green-deep shadow-xs transition-[opacity,color,background-color] duration-300 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:bg-nairat-green group-hover:text-white group-focus-visible:bg-nairat-green group-focus-visible:text-white [@media(prefers-reduced-transparency:reduce)]:bg-white">
        {settings.headerCtaLabel[locale]}
        <ArrowUpRight aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
      </span>

      {/* Product name, with its short description: revealed on hover or focus, always shown on touch screens */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 text-start">
        <h2 className="font-display text-base sm:text-lg font-semibold text-white tracking-tight drop-shadow-xs">
          {displayName}
        </h2>
        {description && (
          <div className="grid grid-rows-[1fr] [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus:grid-rows-[1fr] group-focus:opacity-100 transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.2,0.9,0.3,1)] motion-reduce:transition-opacity">
            <div className="overflow-hidden">
              <p className="pt-1.5 font-sans text-xs sm:text-sm leading-snug text-white/90">{description}</p>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
