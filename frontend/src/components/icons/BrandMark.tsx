import React from 'react';
import {
  MusicNotes,
  MicrophoneStage,
  Trophy,
  MaskHappy,
  Sparkle,
} from '@phosphor-icons/react';

/**
 * Custom dotted-sphere brand mark inspired by the Eventra/EventPass reference UI.
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="5" r="2" />
    <circle cx="10" cy="7.5" r="1.8" />
    <circle cx="22" cy="7.5" r="1.8" />
    <circle cx="6.5" cy="12" r="1.7" />
    <circle cx="12.5" cy="12" r="2" />
    <circle cx="19.5" cy="12" r="2" />
    <circle cx="25.5" cy="12" r="1.7" />
    <circle cx="5" cy="16" r="1.6" />
    <circle cx="10.5" cy="16" r="2.1" />
    <circle cx="16" cy="16" r="2.2" />
    <circle cx="21.5" cy="16" r="2.1" />
    <circle cx="27" cy="16" r="1.6" />
    <circle cx="6.5" cy="20" r="1.7" />
    <circle cx="12.5" cy="20" r="2" />
    <circle cx="19.5" cy="20" r="2" />
    <circle cx="25.5" cy="20" r="1.7" />
    <circle cx="10" cy="24.5" r="1.8" />
    <circle cx="22" cy="24.5" r="1.8" />
    <circle cx="16" cy="27" r="2" />
  </svg>
);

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
