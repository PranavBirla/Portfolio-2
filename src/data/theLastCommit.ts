import type { TheLastCommitInfo } from '@/types/portfolio';

/**
 * Concise, editorial metadata for The Last Commit.
 * Set `exploreUrl` once the official TLC organization domain is confirmed.
 */
export const theLastCommitData: TheLastCommitInfo = {
  name: 'THE LAST COMMIT',
  role: 'Founder & Lead Developer',
  statement: 'Building practical products with real-world impact.',
  logo: {
    fallbackSrc: '/images/The Last Commit LOGO.png',
    alt: 'The Last Commit logo',
    width: 969,
    height: 969,
    objectFit: 'cover',
  },
  productSlugs: ['tlc-vault', 'tlc-bot', 'apoint', 'gridsift', 'resee', 'ai-agents'],
  exploreUrl: null,
};
