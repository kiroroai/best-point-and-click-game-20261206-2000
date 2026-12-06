// audio.js: every sound is synthesized with WebAudio, no audio files.
// Purr, key jingle, oil pour, lamp strike and beam hum are each one short
// function with a named purpose. The context starts on the first user
// gesture, and M toggles mute. Nothing here loads over the network.

export function createSoundBank() {
  let ctx = null;
  let muted = false;
  let humNodes = null;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, gainValue, when = 0) {
    const c = ensureCtx();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = c.currentTime + when;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(gainValue, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  }

  function noise(seconds, filterFreq, gainValue, when = 0) {
    const c = ensureCtx();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * seconds);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = c.createGain();
    const t = c.currentTime + when;
    gain.gain.setValueAtTime(gainValue, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(t);
  }

  return {
    unlock() {
      ensureCtx();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopHum();
      return muted;
    },
    click() {
      tone(660, 0.08, 'sine', 0.08);
    },
    purr() {
      // A low tremolo purr: two slow beats, felt more than heard.
      const c = ensureCtx();
      if (!c || muted) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 52;
      lfo.type = 'sine';
      lfo.frequency.value = 24;
      lfoGain.gain.value = 0.05;
      gain.gain.setValueAtTime(0.0001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.4);
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(c.destination);
      osc.start();
      lfo.start();
      osc.stop(c.currentTime + 1.5);
      lfo.stop(c.currentTime + 1.5);
    },
    jingle() {
      tone(1568, 0.12, 'sine', 0.1);
      tone(2093, 0.16, 'sine', 0.1, 0.07);
      tone(2637, 0.2, 'sine', 0.08, 0.14);
    },
    pour() {
      noise(0.9, 900, 0.12);
      tone(220, 0.7, 'sine', 0.04);
    },
    strike() {
      noise(0.12, 4000, 0.2);
      tone(880, 0.5, 'sine', 0.1, 0.05);
      tone(1318, 0.6, 'sine', 0.06, 0.12);
    },
    chime() {
      // Three soft notes for the ending, when the beam finds the ships.
      tone(523, 0.5, 'sine', 0.09);
      tone(659, 0.5, 'sine', 0.09, 0.16);
      tone(784, 0.9, 'sine', 0.1, 0.32);
    },
    startHum() {
      const c = ensureCtx();
      if (!c || muted || humNodes) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = 82;
      gain.gain.setValueAtTime(0.0001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, c.currentTime + 1.2);
      osc.connect(gain).connect(c.destination);
      osc.start();
      humNodes = { osc, gain };
    },
    stopHum() {
      if (!humNodes || !ctx) return;
      const { osc, gain } = humNodes;
      humNodes = null;
      gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      osc.stop(ctx.currentTime + 0.5);
    },
  };
}
