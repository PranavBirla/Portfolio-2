import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/ui';
import { useFocusTrap, useMediaQuery, usePrefersReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { EASE, gsap } from '@/lib/gsap';
import { midiToFrequency, PianoSynth } from '@/lib/pianoSynth';

interface PianoKeyDef {
  id: string;
  label: string;
  midi: number;
  frequency: number;
  isBlack: boolean;
  /** Computer keyboard key label shown on desktop */
  hotkey?: string;
  /** Relative white-key index (used to position black keys precisely) */
  whiteIndex: number;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);

// Intuitive 2-octave computer keyboard layout (C4 -> C6)
const KEY_BINDINGS = [
  'a', 'w', 's', 'e', 'd', 'f', 't', 'g', 'y', 'h', 'u', 'j',
  'k', 'o', 'l', 'p', ';', "'",
] as const;

function buildKeys(startOctave: number, octaveCount: number): PianoKeyDef[] {
  const keys: PianoKeyDef[] = [];
  const startMidi = (startOctave + 1) * 12;
  const totalSemitones = octaveCount * 12 + 1; // Include closing C note
  let whiteIndex = 0;

  for (let i = 0; i < totalSemitones; i += 1) {
    const midi = startMidi + i;
    const semitone = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    const name = NOTE_NAMES[semitone] ?? 'C';
    const isBlack = BLACK_SEMITONES.has(semitone);
    const binding = KEY_BINDINGS[i];

    keys.push({
      id: `${name}${octave}`,
      label: `${name}${octave}`,
      midi,
      frequency: midiToFrequency(midi),
      isBlack,
      hotkey: binding ? binding.toUpperCase() : undefined,
      whiteIndex: isBlack ? whiteIndex - 1 : whiteIndex,
    });

    if (!isBlack) {
      whiteIndex += 1;
    }
  }

  return keys;
}

export interface PianoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Lazy-loaded interactive Web Audio piano modal.
 * - Pure Web Audio synthesis via PianoSynth (AudioContext created only on first note).
 * - Multi-touch, mouse pointer, and physical keyboard polyphonic playback.
 * - Responsive octave range: 2 octaves on tablet/desktop, 1 octave + shifter on mobile.
 * - Releases all voices & disposes AudioContext cleanly on close/unmount.
 */
export function PianoModal({ isOpen, onClose }: PianoModalProps) {
  const isCompact = useMediaQuery('(max-width: 767px)');
  const reducedMotion = usePrefersReducedMotion();

  const [baseOctave, setBaseOctave] = useState(4);
  const [activeNotes, setActiveNotes] = useState<ReadonlySet<string>>(() => new Set());
  const [showHotkeys, setShowHotkeys] = useState(true);
  const [lastPlayedNote, setLastPlayedNote] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.75);

  const synthRef = useRef<PianoSynth | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pointerNoteMapRef = useRef<Map<number, string>>(new Map());
  const keyNoteMapRef = useRef<Map<string, string>>(new Map());

  const octaveCount = isCompact ? 1 : 2;
  const clampedOctave = isCompact
    ? Math.max(3, Math.min(5, baseOctave))
    : Math.max(3, Math.min(4, baseOctave));

  const keys = useMemo(
    () => buildKeys(clampedOctave, octaveCount),
    [clampedOctave, octaveCount],
  );
  const whiteKeys = useMemo(() => keys.filter((key) => !key.isBlack), [keys]);
  const blackKeys = useMemo(() => keys.filter((key) => key.isBlack), [keys]);

  const hotkeyLookup = useMemo(() => {
    const map = new Map<string, PianoKeyDef>();
    keys.forEach((keyDef) => {
      if (keyDef.hotkey) {
        map.set(keyDef.hotkey.toLowerCase(), keyDef);
      }
    });
    return map;
  }, [keys]);

  const getSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = new PianoSynth();
      synthRef.current.setVolume(volume);
    }
    return synthRef.current;
  }, [volume]);

  const triggerNoteOn = useCallback(
    (keyDef: PianoKeyDef) => {
      const synth = getSynth();
      synth.noteOn(keyDef.id, keyDef.frequency);
      setLastPlayedNote(keyDef.label);
      setActiveNotes((prev) => {
        if (prev.has(keyDef.id)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(keyDef.id);
        return next;
      });
    },
    [getSynth],
  );

  const triggerNoteOff = useCallback((noteId: string) => {
    synthRef.current?.noteOff(noteId);
    setActiveNotes((prev) => {
      if (!prev.has(noteId)) {
        return prev;
      }
      const next = new Set(prev);
      next.delete(noteId);
      return next;
    });
  }, []);

  const releaseAllNotes = useCallback(() => {
    pointerNoteMapRef.current.clear();
    keyNoteMapRef.current.clear();
    synthRef.current?.releaseAll();
    setActiveNotes((prev) => (prev.size === 0 ? prev : new Set()));
  }, []);

  // Update synth volume when slider changes
  useEffect(() => {
    synthRef.current?.setVolume(volume);
  }, [volume]);

  // Release voices whenever octave layout shifts
  useEffect(() => {
    releaseAllNotes();
  }, [clampedOctave, octaveCount, releaseAllNotes]);

  // Dispose AudioContext completely when modal closes or component unmounts
  useEffect(() => {
    if (!isOpen) {
      releaseAllNotes();
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    }

    return () => {
      pointerNoteMapRef.current.clear();
      keyNoteMapRef.current.clear();
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, [isOpen, releaseAllNotes]);

  // Release stuck keys on window blur / tab switch
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleVisibility = () => {
      if (document.hidden) {
        releaseAllNotes();
      }
    };
    window.addEventListener('blur', releaseAllNotes);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', releaseAllNotes);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isOpen, releaseAllNotes]);

  // Physical keyboard playback (ignores repeats & modifier combos)
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const lower = event.key.toLowerCase();
      const keyDef = hotkeyLookup.get(lower);
      if (!keyDef) {
        return;
      }

      if (keyNoteMapRef.current.has(lower)) {
        return;
      }

      keyNoteMapRef.current.set(lower, keyDef.id);
      triggerNoteOn(keyDef);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const lower = event.key.toLowerCase();
      const noteId = keyNoteMapRef.current.get(lower);
      if (!noteId) {
        return;
      }
      keyNoteMapRef.current.delete(lower);
      triggerNoteOff(noteId);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [hotkeyLookup, isOpen, triggerNoteOff, triggerNoteOn]);

  // Subtle entrance animation respecting prefers-reduced-motion
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    if (!dialog || !backdrop) {
      return;
    }

    if (reducedMotion) {
      gsap.set([dialog, backdrop], { clearProps: 'transform,opacity' });
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: EASE.micro }).fromTo(
      dialog,
      { opacity: 0, y: 20, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: EASE.cinematic, clearProps: 'transform' },
      '-=0.12',
    );

    return () => {
      tl.kill();
    };
  }, [isOpen, reducedMotion]);

  useFocusTrap(dialogRef, {
    active: isOpen,
    onEscape: onClose,
    initialFocusRef: closeButtonRef,
    restoreFocus: true,
  });

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const whiteKeyWidthPercent = 100 / whiteKeys.length;

  const handleKeyPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
    keyDef: PianoKeyDef,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerNoteMapRef.current.set(event.pointerId, keyDef.id);
    triggerNoteOn(keyDef);
  };

  const handleKeyPointerRelease = (event: React.PointerEvent<HTMLButtonElement>) => {
    const noteId = pointerNoteMapRef.current.get(event.pointerId);
    if (!noteId) {
      return;
    }
    pointerNoteMapRef.current.delete(event.pointerId);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    triggerNoteOff(noteId);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-overlay)] flex items-end justify-center p-0 md:items-center md:p-6"
      role="presentation"
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[var(--color-scrim)]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="piano-modal-title"
        tabIndex={-1}
        className="relative z-10 flex w-full max-w-[920px] flex-col gap-6 rounded-t-lg border border-border-hairline bg-bg-primary p-5 text-text-primary shadow-modal focus:outline-none sm:p-7 md:rounded-lg"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border-hairline pb-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-text-muted">
                Web Audio Synth &middot; Easter Egg
              </span>
            </div>
            <h2
              id="piano-modal-title"
              className="font-display-tight text-2xl font-bold text-text-primary sm:text-3xl"
            >
              Interactive Piano
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            data-cursor="button"
            onClick={onClose}
            aria-label="Close piano"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border border-border-hairline bg-bg-secondary text-text-primary transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Compact Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-cursor="button"
              onClick={() => setBaseOctave((prev) => Math.max(3, prev - 1))}
              disabled={clampedOctave <= 3}
              aria-label="Lower octave"
              className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border-strong bg-surface-card text-text-primary transition-colors hover:bg-bg-secondary disabled:pointer-events-none disabled:opacity-35"
            >
              <Icon name="minus" size={15} />
            </button>
            <span className="min-w-20 text-center font-mono text-xs font-semibold tracking-[0.06em] text-text-primary">
              C{clampedOctave}–C{clampedOctave + octaveCount}
            </span>
            <button
              type="button"
              data-cursor="button"
              onClick={() => setBaseOctave((prev) => Math.min(isCompact ? 5 : 4, prev + 1))}
              disabled={clampedOctave >= (isCompact ? 5 : 4)}
              aria-label="Raise octave"
              className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border-strong bg-surface-card text-text-primary transition-colors hover:bg-bg-secondary disabled:pointer-events-none disabled:opacity-35"
            >
              <Icon name="plus" size={15} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-text-muted">
              <span>Vol</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label="Piano volume"
                className="h-1.5 w-20 cursor-pointer accent-[#F36631]"
              />
            </label>

            {!isCompact ? (
              <button
                type="button"
                data-cursor="button"
                onClick={() => setShowHotkeys((prev) => !prev)}
                aria-pressed={showHotkeys}
                className="rounded-pill border border-border-hairline bg-bg-secondary px-3 py-1.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-text-primary transition-colors hover:border-border-strong"
              >
                {showHotkeys ? 'Hide Keys' : 'Show Keys'}
              </button>
            ) : null}

            <span
              aria-live="polite"
              className="min-w-12 text-right font-mono text-xs font-semibold text-text-primary"
            >
              {lastPlayedNote ?? '—'}
            </span>
          </div>
        </div>

        {/* Keyboard Bed */}
        <div
          role="group"
          aria-label="Playable piano keyboard"
          className="relative h-52 w-full select-none overflow-hidden rounded-md border border-border-strong bg-text-primary p-1 touch-none sm:h-64"
        >
          {/* White keys */}
          <div className="flex h-full w-full gap-[2px]">
            {whiteKeys.map((keyDef) => {
              const isActive = activeNotes.has(keyDef.id);
              return (
                <button
                  key={keyDef.id}
                  type="button"
                  aria-label={`Play note ${keyDef.label}`}
                  aria-pressed={isActive}
                  onPointerDown={(event) => handleKeyPointerDown(event, keyDef)}
                  onPointerUp={handleKeyPointerRelease}
                  onPointerCancel={handleKeyPointerRelease}
                  onLostPointerCapture={handleKeyPointerRelease}
                  className={cn(
                    'relative flex h-full flex-1 flex-col items-center justify-end rounded-b-[4px] border-t-0 pb-3 transition-[background-color,transform] duration-75 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                    isActive
                      ? 'translate-y-[2px] bg-[#FCE1D4]'
                      : 'bg-white hover:bg-[#F7F7F2]',
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-1 bg-accent"
                    />
                  ) : null}

                  {!isCompact && showHotkeys && keyDef.hotkey ? (
                    <span className="mb-1 rounded-[3px] border border-border-hairline bg-bg-secondary px-1 py-0.5 font-mono text-[0.6rem] font-semibold text-text-muted">
                      {keyDef.hotkey}
                    </span>
                  ) : null}

                  <span className="font-mono text-[0.62rem] font-semibold text-text-muted">
                    {keyDef.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Black keys positioned proportionally between white keys */}
          <div className="pointer-events-none absolute inset-x-1 top-1 h-[60%]">
            {blackKeys.map((keyDef) => {
              const isActive = activeNotes.has(keyDef.id);
              const leftPercent = (keyDef.whiteIndex + 1) * whiteKeyWidthPercent;
              const widthPercent = whiteKeyWidthPercent * 0.62;

              return (
                <button
                  key={keyDef.id}
                  type="button"
                  aria-label={`Play note ${keyDef.label}`}
                  aria-pressed={isActive}
                  onPointerDown={(event) => handleKeyPointerDown(event, keyDef)}
                  onPointerUp={handleKeyPointerRelease}
                  onPointerCancel={handleKeyPointerRelease}
                  onLostPointerCapture={handleKeyPointerRelease}
                  style={{
                    left: `${leftPercent}%`,
                    width: `${widthPercent}%`,
                  }}
                  className={cn(
                    'pointer-events-auto absolute top-0 flex h-full -translate-x-1/2 flex-col items-center justify-end rounded-b-[4px] border border-black/30 pb-2.5 shadow-md transition-[background-color,transform] duration-75 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                    isActive
                      ? 'translate-y-[2px] bg-accent text-accent-ink'
                      : 'bg-[#191B16] text-white/80 hover:bg-[#2B2E26]',
                  )}
                >
                  {!isCompact && showHotkeys && keyDef.hotkey ? (
                    <span className="font-mono text-[0.58rem] font-semibold">
                      {keyDef.hotkey}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Hint */}
        <div className="flex flex-col gap-1 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body">
            {isCompact
              ? 'Tap keys to play chords. Use − / + to shift octaves.'
              : 'Click, tap, or play with your keyboard (A–L for white keys, W/E/T/Y/U/O/P for sharps).'}
          </p>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.1em]">
            Esc to close
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default PianoModal;
