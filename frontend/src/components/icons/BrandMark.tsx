import React from 'react';
import {
  MusicNotes,
  MicrophoneStage,
  Trophy,
  MaskHappy,
  Sparkle,
} from '@phosphor-icons/react';

/**
 * Crisp 3-fanned-ticket icon mark (Teal, Amber, Coral-Red with notches & dashed stitch).
 */
export const TicketLogoIcon: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
    {/* Back Teal Ticket */}
    <g transform="rotate(-34 22 46)">
      <rect x="20" y="16" width="18" height="30" rx="2" fill="#00A99D" />
    </g>
    {/* Middle Amber Ticket */}
    <g transform="rotate(-22 22 46)">
      <rect x="20" y="13" width="19" height="33" rx="2" fill="#FBB03B" />
    </g>
    {/* Front Coral-Red Ticket with Notches & Dashed Stitch */}
    <g transform="rotate(-10 22 46)">
      <path
        d="M20 9 H26.5 A3 3 0 0 0 32.5 9 H39 V46 H32.5 A3 3 0 0 0 26.5 46 H20 Z"
        fill="#EF3E36"
      />
      <path
        d="M22.3 11.3 H25.4 A4.2 4.2 0 0 0 33.6 11.3 H36.7 V43.7 H33.6 A4.2 4.2 0 0 0 25.4 43.7 H22.3 Z"
        stroke="#FFFFFF"
        strokeWidth="1.25"
        strokeDasharray="2.3 1.7"
        fill="none"
      />
    </g>
  </svg>
);

/**
 * Full top-left corner logo rendered as a single pixel-perfect SVG
 * so the coral-red dot is mathematically centered over the "i" stem.
 */
export const FullTicketLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`inline-flex items-center select-none ${className}`} aria-label="ticket">
    <svg
      viewBox="0 0 180 52"
      fill="none"
      className="h-10 w-auto"
      role="img"
      aria-label="ticket logo"
    >
      {/* Fanned Ticket Mark */}
      <g transform="rotate(-34 22 44)">
        <rect x="20" y="15" width="17" height="29" rx="2" fill="#00A99D" />
      </g>
      <g transform="rotate(-22 22 44)">
        <rect x="20" y="12" width="18" height="32" rx="2" fill="#FBB03B" />
      </g>
      <g transform="rotate(-10 22 44)">
        <path
          d="M20 8 H26 A3 3 0 0 0 32 8 H38 V44 H32 A3 3 0 0 0 26 44 H20 Z"
          fill="#EF3E36"
        />
        <path
          d="M22.2 10.2 H25 A4 4 0 0 0 33 10.2 H35.8 V41.8 H33 A4 4 0 0 0 25 41.8 H22.2 Z"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeDasharray="2.2 1.6"
          fill="none"
        />
      </g>

      {/* Geometric "ticket" Wordmark */}
      {/* t */}
      <path
        d="M57 14 H62.5 V19.5 H67 V24 H62.5 V33 C62.5 34.7 63.4 35.5 65.2 35.5 H67.2 V40 H64 C59.2 40 57 37.5 57 33.2 V24 H53.8 V19.5 H57 V14 Z"
        fill="#222222"
      />

      {/* i (stem + mathematically centered coral-red dot) */}
      <rect x="71" y="19.5" width="5.5" height="20.5" rx="1" fill="#222222" />
      <circle cx="73.75" cy="13.5" r="3.4" fill="#EF3E36" />

      {/* c */}
      <path
        d="M91.5 19 C96 19 99.5 21.5 100.7 25.5 H95 C94.2 23.9 92.9 23.2 91.2 23.2 C88.3 23.2 86.5 25.6 86.5 29.7 C86.5 33.8 88.3 36.2 91.2 36.2 C93 36.2 94.3 35.4 95.1 33.8 H100.8 C99.6 37.9 96 40.5 91.4 40.5 C85.1 40.5 80.8 36.2 80.8 29.7 C80.8 23.3 85.1 19 91.5 19 Z"
        fill="#222222"
      />

      {/* k */}
      <path
        d="M104.5 11.5 H110 V27.5 L116.8 19.5 H123.3 L115.6 28.4 L123.8 40 H117.2 L111.7 31.8 L110 33.7 V40 H104.5 V11.5 Z"
        fill="#222222"
      />

      {/* e */}
      <path
        d="M134.5 19 C140.6 19 144.6 23.2 144.6 29.5 C144.6 30.2 144.5 30.9 144.4 31.4 H129.8 C130.3 34.4 132.2 36.2 135 36.2 C137 36.2 138.4 35.4 139.2 34.1 H144.3 C143 38.1 139.5 40.5 134.8 40.5 C128.4 40.5 124.2 36.2 124.2 29.7 C124.2 23.3 128.5 19 134.5 19 Z M129.9 27.5 H139.1 C138.8 24.8 137 23.1 134.5 23.1 C132 23.1 130.3 24.8 129.9 27.5 Z"
        fill="#222222"
      />

      {/* t */}
      <path
        d="M149.5 14 H155 V19.5 H159.5 V24 H155 V33 C155 34.7 155.9 35.5 157.7 35.5 H159.7 V40 H156.5 C151.7 40 149.5 37.5 149.5 33.2 V24 H146.3 V19.5 H149.5 V14 Z"
        fill="#222222"
      />
    </svg>
  </div>
);

export const BrandMark = TicketLogoIcon;

/**
 * Returns a Phosphor duotone icon tailored to each event category.
 */
export const CategoryIcon: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-4 h-4',
}) => {
  switch (category.toLowerCase()) {
    case 'concert':
      return <MusicNotes weight="duotone" className={className} />;
    case 'conference':
      return <MicrophoneStage weight="duotone" className={className} />;
    case 'sports':
      return <Trophy weight="duotone" className={className} />;
    case 'theatre':
      return <MaskHappy weight="duotone" className={className} />;
    default:
      return <Sparkle weight="duotone" className={className} />;
  }
};
