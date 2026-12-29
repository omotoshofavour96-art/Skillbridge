import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
  /** 'light' inverts the wordmark for use on the navy authentication panel. */
  tone?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  className = '',
  tone = 'dark',
}) => (
  <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="#173B70" />
      {/* Balanced twin bridge span connecting beginner to professional */}
      <path
        d="M6.5 23.5C9.5 16.5 14 13.5 18 13.5C22 13.5 26.5 16.5 29.5 23.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M6.5 23.5H29.5"
        stroke="#8BB3DF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M12.5 23.5V16.8"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <path
        d="M23.5 23.5V16.8"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      {/* Teal progress crest node */}
      <circle cx="18" cy="13.5" r="3" fill="#23B5C4" />
      {/* Warm amber capstone highlight */}
      <circle cx="29" cy="23.5" r="2.2" fill="#F4B942" />
    </svg>
    {!compact && (
      <div className="leading-none">
        <div
          className={`text-[17px] font-bold tracking-[-0.02em] ${
            tone === 'light' ? 'text-white' : 'text-[#173B70]'
          }`}
        >
          Skill<span className={tone === 'light' ? 'text-[#7BD3DC]' : 'text-[#087F8C]'}>Bridge</span>
        </div>
        <div
          className={`text-[10.5px] font-medium tracking-[0.01em] mt-0.5 ${
            tone === 'light' ? 'text-white/70' : 'text-[#5F7087]'
          }`}
        >
          Free learning &amp; portfolios
        </div>
      </div>
    )}
  </div>
);
