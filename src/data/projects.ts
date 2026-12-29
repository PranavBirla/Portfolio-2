import type { ProjectItem } from '@/types/portfolio';

/**
 * Centralized product catalog sourced strictly from docs/01-MASTER-PRD.md (§5.6)
 * and owner-supplied URLs. Do not invent metrics, customer counts, achievements,
 * or unverified descriptions.
 */
export const projectsData: readonly ProjectItem[] = [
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
    thumbnail: null,
    media: [
      {
        kind: 'image',
        id: 'tlc-vault-cover',
        asset: null,
        placeholderLabel: 'TLC Vault — Interface Preview',
        placeholderRatio: '16 / 10',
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
    index: '02',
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
    thumbnail: null,
    media: [
      {
        kind: 'image',
        id: 'gridsift-cover',
        asset: null,
        placeholderLabel: 'GridSift — Extension Preview',
        placeholderRatio: '16 / 10',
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
    index: '03',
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
    thumbnail: null,
    media: [
      {
        kind: 'image',
        id: 'resee-cover',
        asset: null,
        placeholderLabel: 'ReSee — Development Preview',
        placeholderRatio: '16 / 10',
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
    index: '04',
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
    thumbnail: null,
    media: [
      {
        kind: 'image',
        id: 'apoint-cover',
        asset: null,
        placeholderLabel: 'Apoint — Product Preview',
        placeholderRatio: '16 / 10',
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
    index: '05',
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
    thumbnail: null,
    media: [
      {
        kind: 'video',
        id: 'ai-agents-demo',
        caption: 'Demonstration recording — AEGIS & THEO',
        src: null,
        poster: null,
        placeholderLabel: 'AI Agents — AEGIS & THEO Demo',
        placeholderRatio: '16 / 9',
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
    index: '06',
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
    thumbnail: null,
    media: [
      {
        kind: 'image',
        id: 'tlc-bot-cover',
        asset: null,
        placeholderLabel: 'TLC Bot — Community Preview',
        placeholderRatio: '16 / 10',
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
