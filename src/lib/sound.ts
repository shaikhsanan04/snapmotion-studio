// ============================================================================
// Web Audio SFX synthesizer — no external audio files
// ============================================================================

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;

  init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private get destination(): AudioNode | null {
    return this.master;
  }

  playPop() {
    this.init();
    if (!this.ctx || !this.destination) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(this.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playClick() {
    this.init();
    if (!this.ctx || !this.destination) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.05);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain).connect(this.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playBell() {
    this.init();
    if (!this.ctx || !this.destination) return;
    const now = this.ctx.currentTime;
    [1318.5, 2637].forEach((freq, index) => {
      if (!this.ctx || !this.destination) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(index === 0 ? 0.16 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.6);
      osc.connect(gain).connect(this.destination);
      osc.start(now);
      osc.stop(now + 0.64);
    });
  }

  playSparkle() {
    this.init();
    if (!this.ctx || !this.destination) return;
    const notes = [1046.5, 1318.5, 1568, 2093];
    notes.forEach((freq, index) => {
      if (!this.ctx || !this.destination) return;
      const start = this.ctx.currentTime + index * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0006, start + 0.28);
      osc.connect(gain).connect(this.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }
}

export const soundEngine = new SoundEngine();
