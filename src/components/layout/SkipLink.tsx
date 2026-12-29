export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-3 z-[var(--z-progress)] -translate-y-24 rounded-pill bg-text-primary px-4 py-2 font-body text-sm font-semibold text-white transition-transform duration-200 focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
    >
      Skip to main content
    </a>
  );
}
