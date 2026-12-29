import type { InterestBlock } from '@/types/portfolio';

/**
 * Sourced from docs/01-MASTER-PRD.md (§8.2–8.4).
 * Extensible discriminated union: append image, audio, video, story, or
 * creative-project blocks here in future updates without restructuring Section 05.
 */
export const personalStatement =
  "I've always been fascinated by the process of turning an idea into something tangible. Whether it's developing a product, composing music or exploring a new business opportunity, I enjoy creating things that didn't exist before.";

export const interestsData: readonly InterestBlock[] = [
  {
    kind: 'interest',
    id: 'pianist',
    label: 'Pianist',
    triggersPiano: true,
  },
  {
    kind: 'interest',
    id: 'music-producer',
    label: 'Music Producer',
  },
  {
    kind: 'interest',
    id: 'content-creator',
    label: 'Content Creator',
  },
  {
    kind: 'interest',
    id: 'entrepreneur',
    label: 'Entrepreneur',
  },
  {
    kind: 'interest',
    id: 'product-development',
    label: 'Product Development Enthusiast',
  },
  {
    kind: 'interest',
    id: 'gamer',
    label: 'Gamer',
  },
];
