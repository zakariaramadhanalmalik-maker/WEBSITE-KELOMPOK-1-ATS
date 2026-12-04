/**
 * Retro 8-bit Chiptune Sound Effects Synthesizer using Web Audio API.
 */
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  _playTone(freqStart, freqEnd, duration, type = "square", volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  jump() {
    this._playTone(260, 580, 0.14, "square", 0.07);
  }

  coin() {
    this._playTone(987.77, 987.77, 0.07, "square", 0.07, 0);
    this._playTone(1318.51, 1318.51, 0.22, "square", 0.07, 0.07);
  }

  stomp() {
    this._playTone(320, 110, 0.12, "triangle", 0.12);
  }

  bump() {
    this._playTone(150, 90, 0.11, "sawtooth", 0.07);
  }

  slideOpen() {
    // Classic 1-Up / Power-up arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone(n, n, 0.08, "square", 0.06, idx * 0.055);
    });
  }

  courseClear() {
    const melody = [
      { f: 523.25, d: 0.11, t: 0 },
      { f: 659.25, d: 0.11, t: 0.11 },
      { f: 783.99, d: 0.11, t: 0.22 },
      { f: 1046.5, d: 0.16, t: 0.33 },
      { f: 783.99, d: 0.11, t: 0.5 },
      { f: 1046.5, d: 0.38, t: 0.62 }
    ];
    melody.forEach((m) => {
      this._playTone(m.f, m.f, m.d, "square", 0.07, m.t);
    });
  }

  bossHit() {
    this._playTone(220, 90, 0.16, "sawtooth", 0.1, 0);
    this._playTone(440, 180, 0.12, "square", 0.07, 0.04);
  }

  bossDefeat() {
    const notes = [392.0, 329.63, 261.63, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone(n, n, idx === notes.length - 1 ? 0.3 : 0.09, "square", 0.08, idx * 0.08);
    });
  }

  dialogueBlip(speaker) {
    if (speaker === "bowser") {
      this._playTone(135, 110, 0.06, "sawtooth", 0.045);
    } else {
      this._playTone(540, 620, 0.045, "square", 0.04);
    }
  }
}

window.retroAudio = new RetroAudio();
