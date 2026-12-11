export interface OrganizerInfo {
  id: string;
  name: string;
  tagline: string;
  avatar: string;
  eventsCount: number;
}

export interface StarInfo {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export const CITIES = [
  'All Cities',
  'Ahmedabad',
  'San Francisco',
  'Mountain View',
  'New York',
  'Austin',
];

export const TOP_ORGANIZERS: OrganizerInfo[] = [
  {
    id: 'org-1',
    name: 'Local Music Events Co.',
    tagline: '10 upcoming concerts with local artists and bands.',
    avatar:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=200&q=80',
    eventsCount: 10,
  },
  {
    id: 'org-2',
    name: 'Vibe & Vision Productions',
    tagline: '8 upcoming concerts with international artists and bands.',
    avatar:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=200&q=80',
    eventsCount: 8,
  },
  {
    id: 'org-3',
    name: 'Infinity Events Organizer',
    tagline: 'Crafting unforgettable experiences for every occasion.',
    avatar:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80',
    eventsCount: 12,
  },
];

export const FEATURED_STARS: StarInfo[] = [
  {
    id: 'star-1',
    name: 'Elena Vance',
    role: 'Indie Pop',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
  },
  {
    id: 'star-2',
    name: 'Marcus Cole',
    role: 'Electronic DJ',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
  },
  {
    id: 'star-3',
    name: 'Aria Lin',
    role: 'Visual Artist',
    avatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=240&q=80',
  },
  {
    id: 'star-4',
    name: 'Devon Brooks',
    role: 'Keynote Speaker',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
  },
  {
    id: 'star-5',
    name: 'Sofia Reyes',
    role: 'Classical Soloist',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80',
  },
];

export const ATTENDEE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
];

const EVENT_CODE_PHOTOS: Record<string, string> = {
  'ASIT-2027-01': '/images/arijit-singh-tour.jpg',
  'MUS-2026-01':
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80',
  'ART-2026-02':
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
  'MUS-2026-03':
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
  'CNF-2026-04':
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  'SPT-2026-05':
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
  'THR-2026-06':
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80',
  'CNF-2026-07':
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80',
  'SPT-2026-08':
    'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=900&q=80',
};

const CATEGORY_PHOTOS: Record<string, string> = {
  concert:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80',
  conference:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  sports:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80',
  theatre:
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80',
};

export function getEventPhoto(eventCode: string, category: string): string {
  return (
    EVENT_CODE_PHOTOS[eventCode] ||
    CATEGORY_PHOTOS[category.toLowerCase()] ||
    CATEGORY_PHOTOS.concert
  );
}

export function getEventOrganizer(category: string): string {
  switch (category.toLowerCase()) {
    case 'concert':
      return 'Infinity Events Organizer';
    case 'conference':
      return 'Sonic Waves Productions';
    case 'sports':
      return 'Bay Area Athletics';
    case 'theatre':
      return 'Visionary Arts Group';
    default:
      return 'Local Music Events Co.';
  }
}
