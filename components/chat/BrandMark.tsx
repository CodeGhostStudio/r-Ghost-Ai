'use client';

import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M23 14L13 33H33L39 22H27L31 14H23Z" fill="currentColor" />
    <path d="M31 28L23 44H50L56 33H37L40 28H31Z" fill="currentColor" />
  </svg>
);
