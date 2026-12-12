import React from 'react';
import { preload } from 'react-dom';

interface HeroPosterProps {
  desktopUrl?: string;
  mobileUrl?: string;
}

const PHONE = '(max-width: 767px)';
const WIDER = '(min-width: 768px)';

/** The still image shown until the video plays; portrait on phones. It is the largest first paint. */
export function HeroPoster({ desktopUrl, mobileUrl }: HeroPosterProps) {
  if (mobileUrl) preload(mobileUrl, { as: 'image', fetchPriority: 'high', media: PHONE });
  if (desktopUrl) preload(desktopUrl, { as: 'image', fetchPriority: 'high', media: WIDER });

  return (
    <>
      {mobileUrl && <PosterLayer url={mobileUrl} className="md:hidden" />}
      {desktopUrl && <PosterLayer url={desktopUrl} className="hidden md:block" />}
    </>
  );
}

function PosterLayer({ url, className }: { url: string; className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url(${url})` }}
    />
  );
}
