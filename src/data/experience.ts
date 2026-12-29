import type { ExperienceEntry } from '@/types/portfolio';

/**
 * Sourced from docs/01-MASTER-PRD.md (§6.2).
 * Exact employment dates and responsibility bullets await owner confirmation.
 */
export const experienceData: readonly ExperienceEntry[] = [
  {
    id: 'wedeption',
    organization: 'Wedeption',
    role: 'Frontend Developer',
    duration: '3 months',
    dateRange: null,
    description: null,
    responsibilities: [],
  },
  {
    id: 'saralone',
    organization: 'SaralOne',
    role: 'Backend Developer',
    duration: '6 months',
    dateRange: null,
    description: null,
    responsibilities: [],
  },
];
