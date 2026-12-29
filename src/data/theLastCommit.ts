import type { TheLastCommitInfo } from '@/types/portfolio';

/**
 * Sourced from docs/01-MASTER-PRD.md (§6.3).
 */
export const theLastCommitData: TheLastCommitInfo = {
  name: 'THE LAST COMMIT',
  role: 'Founder & Lead Developer',
  mission:
    'Help people build products that create real-world impact rather than relying on assumptions.',
  background: [
    'The organization was established from the belief that the AI era should not encourage careless, insecure or assumption-driven development.',
    'Instead, builders should use technology to develop solutions that genuinely improve the world.',
  ],
  structure: [
    'Product-building organization',
    'Developer community',
    'Small core team',
    'Fewer than ten active members',
  ],
  logo: null,
  productSlugs: ['tlc-vault', 'tlc-bot', 'apoint', 'gridsift', 'resee', 'ai-agents'],
  agentInitiativeNote: 'Includes AEGIS and THEO as part of the agent development initiative.',
};
