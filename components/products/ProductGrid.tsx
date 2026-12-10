'use client';

import React from 'react';
import type { ProductItem } from '@/lib/contentTypes';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  category: { slug: string; products: ProductItem[] };
}

export function ProductGrid({ category }: ProductGridProps) {
  return (
    <section className="bg-white py-10 sm:py-14 lg:py-16">
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Product grid: 2 columns on phones/tablets, 3 on desktop. A partial last row is centred. */}
        <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
          {category.products.map((product) => (
            <div
              key={product.id}
              className="basis-[calc((100%-0.75rem)/2)] sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
            >
              <ProductCard product={product} categorySlug={category.slug} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
