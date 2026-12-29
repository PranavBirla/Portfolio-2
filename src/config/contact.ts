import type { ContactConfig } from '@/types/portfolio';

const envEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT?.trim();

export const contactConfig: ContactConfig = {
  headline: 'HAVE SOMETHING INTERESTING IN MIND?',
  formspreeEndpoint: envEndpoint && envEndpoint.length > 0 ? envEndpoint : null,
  fields: {
    name: {
      label: 'Name',
      placeholder: 'Your name',
    },
    email: {
      label: 'Email',
      placeholder: 'you@example.com',
    },
    message: {
      label: 'Message',
      placeholder: 'Tell me about your product, idea, or opportunity.',
    },
  },
  messages: {
    submitLabel: 'Send Message',
    submittingLabel: 'Sending...',
    success: 'Message received. I will get back to you soon.',
    error: 'Something went wrong while sending your message. Please try again or email directly.',
    unconfigured: 'Form endpoint is not configured yet. Please reach out via email directly.',
  },
  resumeLabel: 'Download Resume',
  resumeUnavailableHint: 'Resume available upon request until published.',
};
