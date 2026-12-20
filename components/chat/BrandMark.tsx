'use client';

import React, { useState } from 'react';

const HOTLINK_URL = 'https://i.ibb.co/KpTdXCPP/1635.png';
const FALLBACK_ICON_URL = '/pwa-512x512.png';

export const BrandMark: React.FC<{ className?: string; linked?: boolean }> = ({
  className = 'h-16 w-16',
  linked = true,
}) => {
  const [src, setSrc] = useState(HOTLINK_URL);

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="r/Ghost Ai app icon"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== FALLBACK_ICON_URL) setSrc(FALLBACK_ICON_URL);
      }}
      className={`${className} rounded-[22%] object-cover select-none`}
      draggable={false}
    />
  );

  if (!linked) {
    return img;
  }

  return (
    <a
      href="https://ibb.co/39g27t33"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="r/Ghost Ai"
      className="inline-flex shrink-0 items-center justify-center rounded-[22%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2B]"
    >
      {img}
    </a>
  );
};
