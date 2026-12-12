import React from 'react';
import { Download } from 'lucide-react';
import type { ProfileDownload } from '@/lib/profileDownload';

/**
 * A tab resting on the right edge of the screen. Hover or keyboard focus slides the details out;
 * on touch screens a tap on the tab downloads directly.
 */
export function CompanyProfileDownload({ download }: { download: ProfileDownload | null }) {
  if (!download) return null;

  return (
    <a
      href={download.url}
      aria-label={`${download.label}, ${download.fileInfo}`}
      // Slides out and back along the same path, without overshoot; instant for reduced motion.
      className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 translate-x-[calc(100%-3rem)] items-stretch overflow-hidden rounded-s-2xl bg-white text-[#0A2618] shadow-lg ring-1 ring-black/5 transition-[translate,scale,box-shadow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:translate-x-0 hover:shadow-xl focus:outline-none focus-visible:translate-x-0 focus-visible:ring-2 focus-visible:ring-[#168849] active:scale-[0.98] motion-reduce:transition-none"
    >
      <span className="flex w-12 flex-col items-center justify-center gap-2 bg-[#168849] py-4 text-white">
        <Download className="size-5 stroke-[2.5]" aria-hidden="true" />
        {/* Reads bottom to top, so the tab stays narrow. */}
        <span className="rotate-180 whitespace-nowrap font-sans text-xs font-semibold tracking-wide [writing-mode:vertical-rl]">
          {download.tabLabel}
        </span>
      </span>
      <span className="flex flex-col justify-center whitespace-nowrap px-4 font-sans leading-tight">
        <span className="text-sm font-semibold">{download.label}</span>
        <span className="mt-1 text-xs text-[#4B5563]">{download.fileInfo}</span>
      </span>
    </a>
  );
}
