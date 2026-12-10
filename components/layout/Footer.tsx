'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CtaButton } from '@/components/ui/CtaButton';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { useLocale } from '@/context/LocaleContext';
import type { CompanyProfile } from '@/lib/contentTypes';
import { localizedHref } from '@/lib/siteLinks';
import { renderCopyright } from '@/lib/siteText';

export function Footer({ company }: { company: CompanyProfile }) {
  const { locale, settings } = useLocale();
  const { footer } = settings;
  const prefix = locale === 'ar' ? '/ar' : '';
  const { contact } = company;
  const addressLine = locale === 'ar' ? `${contact.addressAr} · ${contact.poBoxAr}` : `${contact.address} · ${contact.poBox}`;

  return (
    <footer className="bg-white text-[#111814] pt-10 sm:pt-12 2xl:pt-16 pb-24 lg:pb-8 2xl:pb-10 border-t border-neutral-200">
      <div className="max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 2xl:space-y-10">

        {/* Top Section: Logo (Left) | "Delivering Freshness" (Center) | CtaButton (Right) */}
        <div className="footer-content-item flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 md:gap-8">

          {/* Left: Brand Logo */}
          <div className="shrink-0 flex items-center">
            <Link href={prefix || '/'} className="inline-block">
              <div className="relative h-12 min-[380px]:h-14 sm:h-16 md:h-20 aspect-[2.4/1]">
                <Image
                  src={locale === 'ar' ? '/LogoAR.webp' : '/LogoEN.webp'}
                  alt="Nairat Food Services"
                  fill
                  sizes="(max-width: 640px) 140px, 192px"
                  className="object-contain rounded-md"
                  loading="lazy"
                />
              </div>
            </Link>
          </div>

          {/* Center: Bold Headline */}
          <div className="text-start md:text-center">
            <h2 className="font-display font-medium text-[20px] min-[380px]:text-[22px] min-[480px]:text-2xl sm:text-3xl lg:text-4xl text-[#111814] tracking-[-0.03em] leading-tight">
              {footer.headline[locale]}
            </h2>
          </div>

          {/* Right: Reusable CtaButton */}
          <div className="shrink-0 self-start md:self-auto">
            <CtaButton href={localizedHref(prefix, footer.ctaPath)} text={footer.ctaLabel[locale]} />
          </div>

        </div>

        {/* Divider 1 */}
        <div className="w-full border-t border-neutral-200" />

        {/* Middle Section: Social Icons | Horizontal Navigation */}
        <div className="footer-content-item flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">

          {/* Social Icons & Corporate Contact Info */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-5">
            {footer.socialLinks.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-800 hover:text-[#168849] hover:border-[#168849] transition-colors shrink-0"
                aria-label={social.label[locale]}
              >
                <SocialIcon platform={social.platform} />
              </a>
            ))}

            <div className="font-sans text-xs text-[#6B7280] space-y-0.5 text-start">
              <p>{addressLine}</p>
              <p className="flex items-center gap-2">
                <bdi dir="ltr">{contact.phone}</bdi>
                <span>•</span>
                <a href={`mailto:${contact.email}`} className="hover:text-[#168849] transition-colors">
                  {contact.email}
                </a>
              </p>
            </div>
          </div>

          {/* Horizontal Navigation Links */}
          <nav className="flex flex-wrap items-center justify-start lg:justify-end gap-x-4 min-[380px]:gap-x-5 sm:gap-x-7 gap-y-2 sm:gap-y-2.5">
            {footer.navigation.map((link) => (
              <Link
                key={link.path}
                href={localizedHref(prefix, link.path)}
                className="font-sans text-xs min-[380px]:text-[13px] sm:text-sm font-medium text-[#6B7280] hover:text-[#168849] transition-colors tracking-[-0.01em]"
              >
                {link.label[locale]}
              </Link>
            ))}
          </nav>

        </div>

        {/* Divider 2 */}
        <div className="w-full border-t border-neutral-200" />

        {/* Bottom Section: Copyright | Terms & Privacy | Credits */}
        <div className="footer-content-item flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 sm:gap-4 text-[11px] min-[380px]:text-xs text-[#9CA3AF] font-normal text-start">
          <p className="text-start">
            {renderCopyright(footer.copyright[locale], new Date().getFullYear())}
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-[#6B7280] text-start">
            <Link href={localizedHref(prefix, '/privacy')} className="hover:text-[#168849] transition-colors">
              {footer.privacyLabel[locale]}
            </Link>
            <span className="text-neutral-300">•</span>
            <Link href={localizedHref(prefix, '/terms')} className="hover:text-[#168849] transition-colors">
              {footer.termsLabel[locale]}
            </Link>
          </div>

          {footer.designCredit && <p className="text-start">{footer.designCredit[locale]}</p>}
        </div>

      </div>
    </footer>
  );
}
