'use client';

import React, { useRef, useEffect, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { CtaButton } from '../ui/CtaButton';
import { useLocale } from '@/context/LocaleContext';
import type { HomePageContent } from '@/sanity/lib/data';

interface HeroProps {
  content?: HomePageContent;
}

export function Hero({ content }: HeroProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { locale, dict } = useLocale();
  const prefix = locale === 'ar' ? '/ar' : '';
  const isAr = locale === 'ar';

  const titleLine1 = isAr
    ? (content?.heroTitleLine1Ar || dict.hero.titleLine1)
    : (content?.heroTitleLine1 || dict.hero.titleLine1);
  const titleLine2 = isAr
    ? (content?.heroTitleLine2Ar || dict.hero.titleLine2)
    : (content?.heroTitleLine2 || dict.hero.titleLine2);
  const subtitle = isAr
    ? (content?.heroSubtitleAr || dict.hero.subtitle)
    : (content?.heroSubtitle || dict.hero.subtitle);
  const ctaPrimary = isAr
    ? (content?.heroCtaPrimaryAr || dict.hero.ctaPrimary)
    : (content?.heroCtaPrimary || dict.hero.ctaPrimary);

  const desktopVideoUrl = content?.heroVideoUrl || '/hero.mp4';
  const mobileVideoUrl = content?.heroVideoMobileUrl || desktopVideoUrl;
  const desktopPosterUrl = content?.heroPosterUrl || '/hero-poster.webp';
  const mobilePosterUrl = content?.heroPosterMobileUrl || '/hero-mobile-poster.webp';

  // Pick the portrait video on phones, landscape elsewhere. Resolved after mount so
  // only one video file is ever downloaded; the poster covers the gap meanwhile.
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const videoUrl = isMobile ? mobileVideoUrl : desktopVideoUrl;
  const posterUrl = isMobile ? mobilePosterUrl : desktopPosterUrl;
  const videoWebmUrl = isMobile ? undefined : content?.heroVideoWebmUrl;

  // Auto-recovery & resilient playback handling
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Explicitly set muted property on the DOM element for strict Safari/iOS policy
    video.muted = true;
    video.defaultMuted = true;

    const playVideo = () => {
      const promise = video.play();
      if (promise !== undefined) {
        promise.catch(() => {
          // Autoplay prevented by browser power-saving mode
        });
      }
    };

    playVideo();

    let isIntersecting = true;

    // Pause playback when scrolled out of viewport to save GPU/CPU and battery
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        if (entry.isIntersecting) {
          playVideo();
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(video);

    // Auto-resume if tab becomes active after being in background or minimized
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isIntersecting && video.paused) {
        playVideo();
      }
    };

    // Auto-resume if stream temporarily stalled or was waiting for buffer
    const handleStall = () => {
      if (video.paused && isIntersecting) {
        playVideo();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    video.addEventListener('waiting', handleStall);
    video.addEventListener('stalled', handleStall);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      video.removeEventListener('waiting', handleStall);
      video.removeEventListener('stalled', handleStall);
    };
  }, [videoUrl, isMobile]);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      // Initial page-load text reveal sequence with faster, responsive timing
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-title-line', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
      }).from(
        '.hero-sub-text',
        {
          y: 14,
          opacity: 0,
          duration: 0.42,
        },
        '-=0.35'
      ).from(
        '.hero-cta-btn',
        {
          y: 10,
          opacity: 0,
          duration: 0.38,
        },
        '-=0.25'
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[88vh] flex flex-col justify-end bg-[#052618] overflow-hidden px-4 sm:px-8"
    >
      {/* Poster as background so it shows before the video is chosen; portrait on phones */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center md:hidden"
        style={{ backgroundImage: `url(${mobilePosterUrl})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center hidden md:block"
        style={{ backgroundImage: `url(${desktopPosterUrl})` }}
      />

      {/* Background Video with preload="auto" and lightweight GPU rendering */}
      {isMobile !== null && (
      <video
        key={videoUrl}
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster={posterUrl}
        disablePictureInPicture
        disableRemotePlayback
        className="absolute inset-0 w-full h-full object-cover pointer-events-none origin-center will-change-transform transform-gpu"
      >
        {videoUrl && <source src={videoUrl} type={videoUrl.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />}
        {videoWebmUrl && videoWebmUrl !== videoUrl && <source src={videoWebmUrl} type="video/webm" />}
      </video>
      )}

      {/* Small bottom overlay so the headline and subheading stay readable */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-black/75 via-black/40 to-transparent pointer-events-none" />

      {/* Main Content Container */}
      <div
        ref={contentRef}
        className="relative max-w-[1140px] 2xl:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 sm:pt-36 pb-14 lg:pb-16 2xl:pb-20 z-10 w-full will-change-transform"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 lg:gap-10 2xl:gap-14 w-full">
          {/* DIV 1: Heading */}
          <div className="w-full lg:w-[62%] text-start">
            <h1 className="font-display text-[calc((100vw-64px)/12)] min-[408px]:text-3xl sm:text-4xl md:text-5xl lg:text-[48px] xl:text-[54px] 2xl:text-[60px] font-bold text-white text-start tracking-[-0.03em] rtl:tracking-normal leading-[1.12] sm:leading-[1.14] rtl:leading-[1.35] rtl:sm:leading-[1.35] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
              <span className="hero-title-line block sm:whitespace-nowrap">{titleLine1}</span>
              <span className="hero-title-line block sm:whitespace-nowrap mt-1.5 sm:mt-2.5">{titleLine2}</span>
            </h1>
          </div>

          {/* DIV 2: Subheading & CTA Button */}
          <div className="w-full lg:w-[38%] flex flex-col justify-end items-start gap-5 2xl:gap-6 text-start">
            <p className="hero-sub-text font-sans text-[15px] sm:text-base 2xl:text-[17px] text-white/95 leading-[1.55] rtl:leading-[1.8] max-w-[44ch] 2xl:max-w-[48ch] text-start text-pretty drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
              {subtitle}
            </p>

            <div className="hero-cta-btn">
              <CtaButton href={`${prefix}/contact`}>
                {ctaPrimary}
              </CtaButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}





