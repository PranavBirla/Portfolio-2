import type { ProjectItem } from '@/types/portfolio';

/**
 * Centralized product catalog sourced strictly from docs/01-MASTER-PRD.md (§5.6)
 * and owner-supplied URLs. Do not invent metrics, customer counts, achievements,
 * or unverified descriptions.
 */
export const projectsData: readonly ProjectItem[] = [
  {
    id: 'keinote',
    index: '02',
    slug: 'keinote',
    name: 'Keinote',
    category: 'Creative Development / Web Application',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A browser-based virtual piano for playing expressive music through touch, mouse and physical keyboard.',
    fullDescription:
      'A beautiful, browser-based virtual piano designed to make playing music accessible through an elegant, responsive and immersive experience.',
    problem: null,
    solution: null,
    highlights: [
      'Interactive virtual piano',
      'Mouse, touch and physical keyboard support',
      'Multiple instrument sounds',
      'Polyphonic audio playback',
      'Built with the Web Audio API',
    ],
    technologies: ['Web Audio API', 'React', 'TypeScript'],
    thumbnail: {
      fallbackSrc: '/images/projects/keinote.png',
      alt: 'Keinote virtual piano interface',
      width: 1901,
      height: 1063,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'keinote-cover',
        asset: {
          fallbackSrc: '/images/projects/keinote.png',
          alt: 'Keinote virtual piano interface',
          width: 1901,
          height: 1063,
          objectFit: 'contain',
        },
        placeholderLabel: 'Keinote — Virtual Piano',
        placeholderRatio: '1901 / 1063',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'tlc-vault',
    index: '01',
    slug: 'tlc-vault',
    name: 'TLC Vault',
    category: 'Developer Tool / Product',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'Store and access practiced code without repeatedly logging into external accounts on shared computers.',
    fullDescription:
      'A platform built for students and developers to store and retrieve practiced code quickly on shared computers without repeatedly signing into external accounts.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/tlc-vault.png',
      alt: 'TLC Vault interface',
      width: 1917,
      height: 907,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'tlc-vault-cover',
        asset: {
          fallbackSrc: '/images/projects/tlc-vault.png',
          alt: 'TLC Vault interface',
          width: 1917,
          height: 907,
          objectFit: 'contain',
        },
        placeholderLabel: 'TLC Vault — Interface Preview',
        placeholderRatio: '1917 / 907',
      },
    ],
    links: {
      live: 'https://vault.thelastcommit.xyz',
      demo: null,
      githubBackend: 'https://github.com/PranavBirla/TLC-Vault-Backend',
      githubFrontend: 'https://github.com/meetpatel1076/TLC-VAULT',
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'gridsift',
    index: '03',
    slug: 'gridsift',
    name: 'GridSift',
    category: 'Chrome Extension',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A Chrome extension for exporting detected web tables directly into Google Sheets or CSV.',
    fullDescription:
      'A Chrome extension built to detect structured tables on web pages and export them directly into Google Sheets or CSV files.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/gridsift.png',
      alt: 'GridSift Chrome extension interface',
      width: 455,
      height: 665,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'gridsift-cover',
        asset: {
          fallbackSrc: '/images/projects/gridsift.png',
          alt: 'GridSift Chrome extension interface',
          width: 455,
          height: 665,
          objectFit: 'contain',
        },
        placeholderLabel: 'GridSift — Extension Preview',
        placeholderRatio: '455 / 665',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore:
        'https://chromewebstore.google.com/detail/pcfcjikmmkhjbhfjfohnmdflaicbahfb',
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'resee',
    index: '04',
    slug: 'resee',
    name: 'ReSee',
    category: 'Browser Experience',
    status: 'in-development',
    statusLabel: 'Under Development',
    shortDescription:
      'A content-saving browser experience designed to organize and revisit saved online content.',
    fullDescription:
      'Currently under development — a content-saving browser experience focused on helping users organize and return to saved online content.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/resee.png',
      alt: 'ReSee browser experience preview',
      width: 1917,
      height: 911,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'resee-cover',
        asset: {
          fallbackSrc: '/images/projects/resee.png',
          alt: 'ReSee browser experience preview',
          width: 1917,
          height: 911,
          objectFit: 'contain',
        },
        placeholderLabel: 'ReSee — Development Preview',
        placeholderRatio: '1917 / 911',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'apoint',
    index: '05',
    slug: 'apoint',
    name: 'Apoint',
    category: 'Web Product',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'An appointment-booking product connecting users and professionals.',
    fullDescription:
      'An appointment-booking product designed to connect users and professionals through a straightforward scheduling experience.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/apoint.png',
      alt: 'Apoint appointment product interface',
      width: 1917,
      height: 1075,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'apoint-cover',
        asset: {
          fallbackSrc: '/images/projects/apoint.png',
          alt: 'Apoint appointment product interface',
          width: 1917,
          height: 1075,
          objectFit: 'contain',
        },
        placeholderLabel: 'Apoint — Product Preview',
        placeholderRatio: '1917 / 1075',
      },
    ],
    links: {
      live: 'https://apoint.in',
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'ai-agents',
    index: '06',
    slug: 'ai-agents',
    name: 'AI Agents',
    category: 'Autonomous Agents',
    status: 'demonstration',
    statusLabel: 'Development / Demo',
    shortDescription:
      'Autonomous Minecraft agents developed as interactive demonstrations: AEGIS and THEO.',
    fullDescription:
      'An agent development initiative showcasing two distinct Minecraft autonomous agents — AEGIS and THEO — accompanied by a demonstration recording.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/ai-agents.png',
      alt: 'AI Agents AEGIS and THEO demonstration',
      width: 846,
      height: 490,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'ai-agents-cover',
        caption: 'AEGIS & THEO autonomous agent demonstration',
        asset: {
          fallbackSrc: '/images/projects/ai-agents.png',
          alt: 'AI Agents AEGIS and THEO demonstration',
          width: 846,
          height: 490,
          objectFit: 'contain',
        },
        placeholderLabel: 'AI Agents — AEGIS & THEO Demo',
        placeholderRatio: '846 / 490',
      },
    ],
    subProducts: [
      {
        id: 'aegis',
        name: 'AEGIS',
        description: 'Personal Minecraft bodyguard and autonomous agent.',
        status: 'demonstration',
      },
      {
        id: 'theo',
        name: 'THEO',
        description: 'Minecraft building agent.',
        status: 'demonstration',
      },
    ],
    links: {
      live: null,
      demo: 'https://drive.google.com/file/d/1rljdH4twfuf9HWhm1h0YquYMQxVQfSiV/view?usp=sharing',
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'tlc-bot',
    index: '07',
    slug: 'tlc-bot',
    name: 'TLC Bot',
    category: 'Community Infrastructure',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A custom Discord community bot developed under The Last Commit.',
    fullDescription:
      'A custom Discord community bot built and operated under The Last Commit.',
    problem: null,
    solution: null,
    highlights: [],
    technologies: [],
    thumbnail: {
      fallbackSrc: '/images/projects/tlc-bot.png',
      alt: 'TLC Bot community interface',
      width: 1192,
      height: 901,
      objectFit: 'cover',
      objectPosition: '50% 100%',
    },
    media: [
      {
        kind: 'image',
        id: 'tlc-bot-cover',
        asset: {
          fallbackSrc: '/images/projects/tlc-bot.png',
          alt: 'TLC Bot community interface',
          width: 1192,
          height: 901,
          objectFit: 'cover',
          objectPosition: '50% 100%',
        },
        placeholderLabel: 'TLC Bot — Community Preview',
        placeholderRatio: '1192 / 901',
      },
    ],
    links: {
      live: 'https://thelastcommitbot-version1.onrender.com/',
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
];

export const getProjectById = (id: string): ProjectItem | undefined =>
  projectsData.find((project) => project.id === id);

export const getProjectBySlug = (slug: string): ProjectItem | undefined =>
  projectsData.find((project) => project.slug === slug);
