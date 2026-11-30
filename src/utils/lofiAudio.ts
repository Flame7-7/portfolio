/**
 * Zero-dependency Web Audio API ambient lo-fi chord loop synthesizer.
 * Plays a gentle, warm low-pass filtered chord progression (Fmaj9 -> Em7 -> Dm9 -> Cmaj9).
 */
class LofiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private intervalId: number | null = null;
  private step = 0;

  // Warm lo-fi neo-soul / ambient chord voicings (frequencies in Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
    [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
    [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
  ];

  private ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playChord(freqs: number[]) {
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const duration = 2.6;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration);
    filter.Q.value = 0.9;
    filter.connect(this.masterGain);

    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();

      // Subtle detune & staggered strum for tactile electric-piano feel
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, now);

      const strumOffset = idx * 0.032;
      const noteStart = now + strumOffset;
      const peakGain = idx === 0 ? 0.14 : 0.075;

      voiceGain.gain.setValueAtTime(0.0001, noteStart);
      voiceGain.gain.linearRampToValueAtTime(peakGain, noteStart + 0.08);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, noteStart + duration);

      osc.connect(voiceGain);
      voiceGain.connect(filter);

      osc.start(noteStart);
      osc.stop(noteStart + duration + 0.05);
    });
  }

  public start() {
    if (this.isPlaying) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.32, now + 0.35);

    this.playChord(this.chords[this.step % this.chords.length]);
    this.step += 1;

    this.intervalId = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.playChord(this.chords[this.step % this.chords.length]);
      this.step += 1;
    }, 2400);
  }

  public stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }
}

export const lofiAudio = new LofiAudioEngine();
