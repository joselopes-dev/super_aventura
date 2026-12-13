import { EnvironmentType } from './GameState';

class WebAudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;
  private musicTimer: number | null = null;
  private musicPaused = false;
  private musicPlaying = false;
  private stepIndex = 0;
  private environment: EnvironmentType = 'grass';
  private fastTempo = false;

  // Cheerful adventure melody (Grass / Forest)
  private readonly melodyNotes = [
    72, 0, 76, 79, 0, 76, 79, 84,
    0, 81, 79, 76, 74, 0, 72, 0,
    72, 0, 76, 79, 0, 81, 79, 77,
    76, 74, 72, 74, 76, 0, 0, 0,
    77, 0, 81, 84, 0, 81, 79, 76,
    74, 0, 76, 77, 79, 0, 74, 0,
    72, 76, 79, 84, 83, 81, 79, 76,
    74, 77, 76, 74, 72, 0, 0, 0,
  ];

  // Crystal / Ice crystalline arpeggio
  private readonly iceMelodyNotes = [
    79, 83, 86, 0, 84, 83, 79, 0,
    76, 79, 83, 0, 81, 79, 76, 0,
    74, 79, 83, 86, 0, 84, 81, 79,
    76, 79, 81, 79, 74, 0, 0, 0,
  ];

  // Desert mystic harmonic motif
  private readonly desertMelodyNotes = [
    69, 70, 73, 76, 0, 73, 70, 69,
    73, 76, 77, 76, 73, 0, 70, 0,
    69, 73, 76, 79, 77, 76, 73, 70,
    69, 70, 73, 70, 69, 0, 0, 0,
  ];

  // Castle / Lava / Underground tense minor motif
  private readonly castleMelodyNotes = [
    64, 67, 71, 0, 72, 71, 69, 67,
    64, 0, 67, 69, 71, 0, 66, 0,
    64, 67, 71, 0, 76, 74, 72, 71,
    69, 67, 66, 67, 64, 0, 0, 0,
  ];

  private readonly bassNotes = [
    48, 0, 55, 0, 48, 0, 55, 0,
    53, 0, 48, 0, 55, 0, 48, 0,
    48, 0, 55, 0, 53, 0, 55, 0,
    48, 0, 55, 0, 48, 50, 52, 55,
    53, 0, 60, 0, 48, 0, 55, 0,
    50, 0, 55, 0, 55, 0, 43, 0,
    48, 0, 55, 0, 53, 0, 48, 0,
    55, 0, 43, 0, 48, 0, 48, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public setMusicMuted(musicMuted: boolean): void {
    this.musicMuted = musicMuted;
  }

  public setEnvironment(env: EnvironmentType): void {
    this.environment = env;
  }

  public setFastTempo(fast: boolean): void {
    this.fastTempo = fast;
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.12,
    slideToFreq?: number,
    delay = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, slideToFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(isDouble = false): void {
    if (isDouble) {
      this.playTone(390, 0.14, 'triangle', 0.14, 780);
      this.playTone(580, 0.12, 'square', 0.07, 940, 0.04);
    } else {
      this.playTone(260, 0.15, 'square', 0.1, 620);
    }
  }

  public playSwim(): void {
    this.playTone(210, 0.11, 'sine', 0.11, 440);
  }

  public playSkid(): void {
    this.playTone(170, 0.06, 'sawtooth', 0.04, 120);
  }

  public playCoin(special = false): void {
    if (special) {
      this.playTone(987.77, 0.07, 'square', 0.1);
      this.playTone(1318.51, 0.08, 'square', 0.1, undefined, 0.06);
      this.playTone(1567.98, 0.16, 'triangle', 0.11, undefined, 0.12);
    } else {
      this.playTone(987.77, 0.07, 'square', 0.09);
      this.playTone(1318.51, 0.22, 'square', 0.09, undefined, 0.065);
    }
  }

  public playBump(): void {
    this.playTone(150, 0.09, 'square', 0.11, 85);
  }

  public playBrickBreak(): void {
    this.playTone(220, 0.07, 'sawtooth', 0.12, 95);
    this.playTone(140, 0.1, 'square', 0.1, 60, 0.04);
  }

  public playPlatformBreak(): void {
    this.playTone(190, 0.09, 'sawtooth', 0.11, 75);
    this.playTone(120, 0.12, 'triangle', 0.09, 55, 0.05);
  }

  public playSecretReveal(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.12, 'triangle', 0.12, undefined, idx * 0.05);
    });
  }

  public playTransformUp(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.09, 'square', 0.09, undefined, idx * 0.045);
    });
  }

  public playShrink(): void {
    this.playTone(540, 0.2, 'sawtooth', 0.12, 160);
  }

  public playFireball(): void {
    this.playTone(620, 0.09, 'sawtooth', 0.09, 260);
  }

  public playIceBolt(): void {
    this.playTone(1180, 0.1, 'triangle', 0.1, 680);
  }

  public playFreeze(): void {
    this.playTone(1320, 0.08, 'sine', 0.1, 1760);
    this.playTone(1760, 0.14, 'triangle', 0.09, 980, 0.05);
  }

  public playStarStart(): void {
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((f, i) => this.playTone(f, 0.09, 'square', 0.09, undefined, i * 0.05));
  }

  public playPipe(): void {
    this.playTone(440, 0.1, 'square', 0.1, 180);
    this.playTone(320, 0.12, 'square', 0.09, 140, 0.09);
  }

  public playTimeBonus(): void {
    this.playTone(784, 0.08, 'triangle', 0.12);
    this.playTone(1174, 0.16, 'triangle', 0.12, undefined, 0.08);
  }

  public playStomp(): void {
    this.playTone(320, 0.09, 'square', 0.12, 120);
    this.playTone(480, 0.09, 'triangle', 0.1, 660, 0.05);
  }

  public playBossHit(): void {
    this.playTone(220, 0.14, 'sawtooth', 0.14, 90);
    this.playTone(440, 0.12, 'square', 0.09, 180, 0.05);
  }

  public playBossDefeat(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.16, 'square', 0.11, undefined, idx * 0.08);
      this.playTone(f * 0.5, 0.18, 'triangle', 0.11, undefined, idx * 0.08);
    });
  }

  public playPowerUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.11, 'square', 0.09, undefined, idx * 0.06);
    });
  }

  public playCheckpoint(): void {
    this.playTone(587.33, 0.09, 'triangle', 0.12);
    this.playTone(783.99, 0.1, 'triangle', 0.12, undefined, 0.08);
    this.playTone(1046.5, 0.18, 'triangle', 0.12, undefined, 0.16);
  }

  public playHurt(): void {
    this.playTone(300, 0.18, 'sawtooth', 0.14, 110);
    this.playTone(210, 0.22, 'square', 0.1, 80, 0.08);
  }

  public playPause(): void {
    this.playTone(660, 0.06, 'square', 0.08);
    this.playTone(494, 0.08, 'square', 0.08, undefined, 0.055);
  }

  public playVictory(): void {
    const fanfare = [
      { f: 523.25, d: 0.11, t: 0 },
      { f: 659.25, d: 0.11, t: 0.11 },
      { f: 783.99, d: 0.11, t: 0.22 },
      { f: 1046.5, d: 0.24, t: 0.33 },
      { f: 783.99, d: 0.12, t: 0.58 },
      { f: 1046.5, d: 0.42, t: 0.72 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.d, 'square', 0.1, undefined, n.t);
      this.playTone(n.f * 0.5, n.d, 'triangle', 0.1, undefined, n.t);
    });
  }

  public playCampaignVictory(): void {
    const fanfare = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.1 },
      { f: 783.99, d: 0.1, t: 0.2 },
      { f: 1046.5, d: 0.22, t: 0.3 },
      { f: 987.77, d: 0.12, t: 0.54 },
      { f: 1046.5, d: 0.14, t: 0.68 },
      { f: 1318.51, d: 0.28, t: 0.84 },
      { f: 1567.98, d: 0.55, t: 1.14 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.d, 'square', 0.11, undefined, n.t);
      this.playTone(n.f * 0.5, n.d, 'triangle', 0.11, undefined, n.t);
    });
  }

  public playGameOver(): void {
    const notes = [
      { f: 392.0, d: 0.18, t: 0 },
      { f: 349.23, d: 0.18, t: 0.2 },
      { f: 329.63, d: 0.18, t: 0.4 },
      { f: 261.63, d: 0.45, t: 0.6 },
    ];
    notes.forEach((n) => {
      this.playTone(n.f, n.d, 'sawtooth', 0.09, undefined, n.t);
    });
  }

  public startMusic(): void {
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.musicPaused = false;
    this.stepIndex = 0;

    const tick = () => {
      if (!this.musicPlaying) return;
      if (!this.musicPaused && !this.muted && !this.musicMuted) {
        const ctx = this.ensureContext();
        if (ctx && ctx.state === 'running') {
          let melody = this.melodyNotes;
          let wave: OscillatorType = 'square';
          let shift = 0;

          if (
            this.environment === 'castle' ||
            this.environment === 'lava' ||
            this.environment === 'underground'
          ) {
            melody = this.castleMelodyNotes;
            shift = this.environment === 'lava' ? 2 : 0;
          } else if (this.environment === 'ice') {
            melody = this.iceMelodyNotes;
            wave = 'triangle';
          } else if (this.environment === 'desert') {
            melody = this.desertMelodyNotes;
            wave = 'sawtooth';
          } else if (this.environment === 'water') {
            melody = this.melodyNotes;
            wave = 'sine';
            shift = -2;
          } else if (this.environment === 'forest') {
            melody = this.melodyNotes;
            shift = 3;
          }

          if (this.fastTempo) shift += 5;

          const idx = this.stepIndex % melody.length;
          const mNote = melody[idx];
          const bNote = this.bassNotes[this.stepIndex % this.bassNotes.length];

          if (mNote > 0) {
            this.playTone(
              this.midiToFreq(mNote + shift),
              0.12,
              wave,
              wave === 'sawtooth' ? 0.022 : 0.03
            );
          }
          if (bNote > 0) {
            this.playTone(
              this.midiToFreq(bNote + shift),
              0.14,
              'triangle',
              0.042
            );
          }
          this.stepIndex = (this.stepIndex + 1) % 64;
        }
      }
      const interval = this.fastTempo
        ? 115
        : this.environment === 'water'
          ? 195
          : this.environment === 'lava' || this.environment === 'castle'
            ? 150
            : 165;
      this.musicTimer = window.setTimeout(tick, interval);
    };

    this.musicTimer = window.setTimeout(tick, 165);
  }

  public setMusicPaused(paused: boolean): void {
    this.musicPaused = paused;
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioManager = new WebAudioManager();
