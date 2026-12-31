import { useRef } from 'react';
import { socialLinks } from '@/config/socials';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { ContactForm } from './ContactForm';

/**
 * Section 06 — Contact.
 * Cinematic contact introduction and translucent Formspree panel.
 */
export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const socialLinksToShow = socialLinks.filter(
    (link): link is typeof link & { href: string } =>
      link.href !== null && ['github', 'linkedin', 'instagram'].includes(link.id),
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-contact-reveal]', { clearProps: 'transform,opacity' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-contact-reveal]', section);
        if (items.length === 0) {
          return;
        }

        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: EASE.editorial,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: items[0],
              start: 'top 84%',
              once: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      data-nav-theme="dark"
      className="relative isolate scroll-mt-24 overflow-hidden bg-[#171716] text-white"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(179,42,34,0.34),transparent_28%),linear-gradient(135deg,#171716_0%,#24201d_48%,#101010_100%)]" />
        <div className="absolute -top-[18%] left-[-10%] h-[70%] w-[58%] rotate-[18deg] rounded-[50%] border border-white/8 bg-[linear-gradient(145deg,rgba(180,55,43,0.42),rgba(90,25,22,0.08)_70%,transparent)] blur-[1px]" />
        <div className="absolute -right-[12%] bottom-[-28%] h-[78%] w-[68%] -rotate-[14deg] rounded-[48%] border border-[#d0b9a1]/10 bg-[radial-gradient(ellipse_at_center,rgba(202,174,145,0.14),rgba(69,22,18,0.18)_52%,transparent_72%)]" />
        <div className="absolute top-[8%] right-[8%] h-28 w-28 rounded-full border border-white/10 sm:h-40 sm:w-40" />
        <div className="absolute right-[11.5%] top-[11.5%] h-7 w-7 rounded-full border border-[#e34a3f]/45 sm:h-10 sm:w-10" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100svh-2rem)] w-full max-w-[1400px] flex-col items-center px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div
          data-contact-reveal
          className="flex w-full flex-col items-center text-center"
        >
          <span className="mb-6 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#ef675b] sm:mb-8">
            Contact
          </span>
          <h2
            id="contact-heading"
            className="font-hero-name text-[clamp(4.25rem,11vw,9.25rem)] font-normal uppercase leading-[0.82] tracking-[-0.035em] text-[#f3eee6]"
          >
            <span className="block">Let's</span>
            <span className="block">Create</span>
          </h2>
          <p className="mt-7 max-w-xl font-body text-sm leading-relaxed text-white/70 sm:mt-9 sm:text-base">
            Open to freelance, collaborations and interesting problems.
          </p>

          <nav aria-label="Social links" className="mt-7 sm:mt-9">
            <ul className="flex items-center gap-3" role="list">
              {socialLinksToShow.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="interactive"
                    aria-label={link.label}
                    className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] font-mono text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-white transition-[border-color,background-color,transform] duration-200 hover:border-[#ef675b]/70 hover:bg-[#ef675b] hover:text-white sm:h-14 sm:w-14"
                  >
                    {link.id === 'github' ? 'GH' : link.id === 'linkedin' ? 'IN' : 'IG'}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div data-contact-reveal className="mt-14 w-full max-w-[760px] sm:mt-20 lg:mt-24">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
