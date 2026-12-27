/**
 * DEAD TIDE — Procedural Abyssal Sonar, Flood-Siren & Hydrophone Audio Engine
 * Automatically switches between open-air fog acoustics (The Ebb) and muffled
 * deep-sea hydrophone acoustics (The Flood) as the Tsunami Wall submerges the map!
 */
class DeadTideAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.envFilter = null; // Lowpass shifts down when submerged underwater!
    this.noiseBuffer = null;
    this.ambient = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    this.envFilter = this.ctx.createBiquadFilter();
    this.envFilter.type = 'lowpass';
    this.envFilter.frequency.value = 16000;

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.44;

    this.envFilter.connect(this.master);
    this.master.connect(this.ctx.destination);

    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.44, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  setSubmerged(isUnderwater) {
    if (!this.ctx || !this.envFilter) return;
    const targetFreq = isUnderwater ? 580 : 16000;
    this.envFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.25);
  }

  startAmbience() {
    this.init();
    if (!this.ctx || this.ambient) return;
    const now = this.ctx.currentTime;

    // Abyssal trench wind / deep ocean current rumble
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);

    // Sub-bass lunar tidal hum (38 Hz)
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(38, now);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.14, now);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.envFilter);

    osc.connect(oscGain);
    oscGain.connect(this.envFilter);

    noise.start(now);
    osc.start(now);
    this.ambient = { noise, osc };
  }

  stopAmbience() {
    if (!this.ambient) return;
    try {
      this.ambient.noise.stop();
      this.ambient.osc.stop();
    } catch (_) {}
    this.ambient = null;
    this.setSubmerged(false);
  }

  playSonarPing() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    [0, 0.24].forEach((delay, idx) => {
      const t = now + delay;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1340, t);
      osc.frequency.exponentialRampToValueAtTime(1290, t + 0.35);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.24 : 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      osc.connect(gain);
      // Connect directly to master so sonar stays crystalline underwater!
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  playFloodSiren() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Haunting cliffside twin-horn tsunami warning siren
    [220, 233.08].forEach(baseF => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseF * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.45, now + 0.95);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.85, now + 1.85);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.95);
    });
  }

  playTsunamiRoar() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 1.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.002, now + 1.85);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now, 0, 1.9);
  }

  playHarpoon() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Pneumatic cannon thump + winch zip
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.envFilter);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playPressureLance() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.11);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(this.envFilter);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playLeviathanRoar() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 1.1);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(310, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.34, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  playSalvageChime() {
    this.init();
    if (!this.ctx || this.muted) return;
    [587.33, 880, 1174.66].forEach((freq, idx) => {
      const t = this.ctx.currentTime + idx * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }
}

window.deadTideAudio = new DeadTideAudio();
