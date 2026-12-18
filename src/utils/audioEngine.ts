import { SoundTone } from '../types/prayer';

export const SOUND_LABELS: Record<SoundTone, string> = {
  adhan_melody: 'نغمة الأذان (مقام الحجاز)',
  takbir: 'تكبيرتان رنانتان',
  dawn_bell: 'جرس الفجر الهادئ',
  gentle_chime: 'تنبيه لطيف ثلاثي',
  silent: 'صامت (إشعار مرئي فقط)',
};

class IslamicAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private loopTimer: number | null = null;
  private activeNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockAudio(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return true;
  }

  private scheduleNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    harmonicRatio = 2
  ) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.45), startTime + 0.08);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, volume * 0.25),
      startTime + duration * 0.55
    );
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const osc1 = ctx.createOscillator();
    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * harmonicRatio, startTime);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.16, startTime);

    osc1.connect(masterGain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);

    this.activeNodes.push(osc1, osc2, masterGain, harmonicGain);
  }

  private playPhrase(tone: SoundTone, volume: number): number {
    if (tone === 'silent') return 0;
    const ctx = this.ensureContext();
    if (!ctx) return 0;

    const now = ctx.currentTime + 0.05;
    const vol = Math.min(1, Math.max(0.05, volume));

    if (tone === 'adhan_melody') {
      // Maqam Hijaz inspired contemplative cadence: D4, Eb4, F#4, G4, A4, Bb4, G4, F#4, D4
      const notes: [number, number, number][] = [
        [293.66, 0.0, 0.75], // D4
        [311.13, 0.7, 0.55], // Eb4
        [369.99, 1.25, 0.9], // F#4
        [392.0, 2.1, 1.15], // G4
        [440.0, 3.4, 0.65], // A4
        [392.0, 4.05, 0.55], // G4
        [369.99, 4.6, 0.7], // F#4
        [311.13, 5.3, 0.5], // Eb4
        [293.66, 5.8, 1.35], // D4
      ];
      for (const [freq, offset, dur] of notes) {
        this.scheduleNote(ctx, freq, now + offset, dur, vol, 'sine', 2);
      }
      return 7600;
    }

    if (tone === 'takbir') {
      const notes: [number, number, number][] = [
        [329.63, 0.0, 0.5],
        [440.0, 0.5, 0.75],
        [392.0, 1.25, 0.9],
        [329.63, 2.5, 0.5],
        [493.88, 3.0, 0.85],
        [440.0, 3.85, 1.1],
      ];
      for (const [freq, offset, dur] of notes) {
        this.scheduleNote(ctx, freq, now + offset, dur, vol, 'triangle', 2);
      }
      return 5400;
    }

    if (tone === 'dawn_bell') {
      const notes: [number, number, number][] = [
        [523.25, 0.0, 1.2],
        [659.25, 0.8, 1.2],
        [783.99, 1.6, 1.6],
        [659.25, 2.8, 1.4],
      ];
      for (const [freq, offset, dur] of notes) {
        this.scheduleNote(ctx, freq, now + offset, dur, vol * 0.85, 'sine', 3);
      }
      return 4600;
    }

    // gentle_chime
    const notes: [number, number, number][] = [
      [440.0, 0.0, 0.7],
      [554.37, 0.45, 0.7],
      [659.25, 0.9, 1.1],
    ];
    for (const [freq, offset, dur] of notes) {
      this.scheduleNote(ctx, freq, now + offset, dur, vol * 0.8, 'sine', 2);
    }
    return 2600;
  }

  public playOnce(tone: SoundTone, volume: number): void {
    this.stop();
    if (tone === 'silent') return;
    this.isPlaying = true;
    const durationMs = this.playPhrase(tone, volume);
    this.loopTimer = window.setTimeout(() => {
      this.isPlaying = false;
    }, durationMs);
  }

  public startAlarmLoop(tone: SoundTone, volume: number): void {
    this.stop();
    if (tone === 'silent') return;
    this.isPlaying = true;

    const triggerLoop = () => {
      if (!this.isPlaying) return;
      const durationMs = this.playPhrase(tone, volume);
      this.loopTimer = window.setTimeout(triggerLoop, Math.max(2500, durationMs + 700));
    };

    triggerLoop();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.activeNodes = [];
  }
}

export const audioEngine = new IslamicAudioEngine();
