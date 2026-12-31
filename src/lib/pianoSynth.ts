/**
 * Pure Web Audio API polyphonic piano-inspired synthesizer.
 * - Zero external audio files or dependencies.
 * - AudioContext is instantiated lazily ONLY after explicit user interaction.
 * - Cleans up oscillator/filter/gain nodes safely after release tails complete.
 */

interface ActiveVoice {
  stop: (releaseSec?: number) => void;
}

const DEFAULT_RELEASE_SEC = 0.42;
const ATTACK_SEC = 0.012;
const DECAY_SEC = 0.22;
const SUSTAIN_LEVEL = 0.38;

export class PianoSynth {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private readonly voices = new Map<string, ActiveVoice>();
  private disposed = false;

  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') {
      return null;
    }

    if (!this.context) {
      const AudioCtor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (!AudioCtor) {
        return null;
      }

      const ctx = new AudioCtor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.12;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.38;

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.context = ctx;
      this.compressor = compressor;
      this.masterGain = masterGain;
    }

    if (this.context.state === 'suspended') {
      void this.context.resume();
    }

    return this.context;
  }

  public noteOn(noteId: string, frequencyHz: number): void {
    const ctx = this.ensureContext();
    const destination = this.compressor;
    if (!ctx || !destination) {
      return;
    }

    // Retrigger cleanly if the same key is struck again
    if (this.voices.has(noteId)) {
      this.noteOff(noteId, 0.05);
    }

    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(Math.min(frequencyHz * 7.5, 6200), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(frequencyHz * 2.1, 420), now + 0.55);

    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(0.75, now + ATTACK_SEC);
    envelope.gain.exponentialRampToValueAtTime(SUSTAIN_LEVEL, now + ATTACK_SEC + DECAY_SEC);

    // Warm fundamental + gentle octave harmonic + slight shimmer
    const fundamental = ctx.createOscillator();
    fundamental.type = 'triangle';
    fundamental.frequency.setValueAtTime(frequencyHz, now);

    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(frequencyHz * 2, now);
    harmonic.detune.value = 2.5;

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    const subTint = ctx.createOscillator();
    subTint.type = 'sine';
    subTint.frequency.setValueAtTime(frequencyHz, now);
    subTint.detune.value = -3;

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.24, now);

    fundamental.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    subTint.connect(subGain);
    subGain.connect(filter);

    filter.connect(envelope);
    envelope.connect(destination);

    fundamental.start(now);
    harmonic.start(now);
    subTint.start(now);

    let stopped = false;

    const stop = (releaseSec = DEFAULT_RELEASE_SEC) => {
      if (stopped) {
        return;
      }
      stopped = true;
      const releaseStart = ctx.currentTime;
      const releaseEnd = releaseStart + releaseSec;

      try {
        envelope.gain.cancelScheduledValues(releaseStart);
        envelope.gain.setValueAtTime(Math.max(envelope.gain.value, 0.0001), releaseStart);
        envelope.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

        const cleanupTime = releaseEnd + 0.04;
        fundamental.stop(cleanupTime);
        harmonic.stop(cleanupTime);
        subTint.stop(cleanupTime);
      } catch {
        // Ignore already-stopped oscillator states
      }

      fundamental.onended = () => {
        fundamental.disconnect();
        harmonic.disconnect();
        harmonicGain.disconnect();
        subTint.disconnect();
        subGain.disconnect();
        filter.disconnect();
        envelope.disconnect();
      };
    };

    this.voices.set(noteId, { stop });
  }

  public noteOff(noteId: string, releaseSec = DEFAULT_RELEASE_SEC): void {
    const voice = this.voices.get(noteId);
    if (!voice) {
      return;
    }
    this.voices.delete(noteId);
    voice.stop(releaseSec);
  }

  public releaseAll(releaseSec = 0.16): void {
    for (const voice of this.voices.values()) {
      voice.stop(releaseSec);
    }
    this.voices.clear();
  }

  public setVolume(value: number): void {
    if (!this.masterGain || !this.context) {
      return;
    }
    const clamped = Math.max(0, Math.min(1, value));
    this.masterGain.gain.setTargetAtTime(clamped * 0.55, this.context.currentTime, 0.02);
  }

  public dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.releaseAll(0.04);

    if (this.context) {
      const ctx = this.context;
      this.context = null;
      this.compressor = null;
      this.masterGain = null;
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {
          // Ignore close errors during teardown
        });
      }
    }
  }
}

/** Compute equal-temperament frequency (A4 = 440Hz) for any MIDI note number. */
export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
