import type { SocialLink } from '@/types/portfolio';

export const socialLinks: readonly SocialLink[] = [
  {
    id: 'email',
    label: 'Email',
    handle: 'pranavbirla06@gmail.com',
    href: 'mailto:pranavbirla06@gmail.com',
    external: false,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/PranavBirla',
    href: 'https://github.com/PranavBirla',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/pranav-birla',
    href: 'https://www.linkedin.com/in/pranav-birla',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: 'instagram.com/pranav.works/',
    href: 'https://www.instagram.com/pranav.works/',
    external: true,
  },
  {
    id: 'twitter',
    label: 'Twitter / X',
    handle: 'Reserved',
    href: null,
    external: true,
  },
];
