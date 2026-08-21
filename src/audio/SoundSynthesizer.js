/**
 * SoundSynthesizer.js
 * High-fidelity, zero-latency Web Audio API procedural sound engine + haptic controller.
 */

import { Capacitor } from '@capacitor/core';
import {
  Haptics,
  ImpactStyle,
  NotificationType
} from '@capacitor/haptics';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.hapticsEnabled = true;

    // Pentatonic scale frequencies for harmonious combo chaining
    this.pentatonicScale = [
      261.63, // C4
      293.66, // D4
      329.63, // E4
      392.00, // G4
      440.00, // A4
      523.25, // C5
      587.33, // D5
      659.25, // E5
      783.99, // G5
      880.00, // A5
      1046.50 // C6
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Sound Effects ---

  /** Soft acoustic wooden marimba tap */
  playTap() {
    if (this.isMuted) {
      this.triggerHaptic('light');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.08);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);

    this.triggerHaptic('light');
  }

  /** Air whoosh / flight sound */
  playFly(direction = 'up') {
    if (this.isMuted) {
      this.triggerHaptic('medium');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = direction === 'up' ? 340 : direction === 'down' ? 240 : 280;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, t + 0.18);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.18);

    this.triggerHaptic('medium');
  }

  /** Melodic pentatonic note for chained combo clears */
  playCombo(comboIndex = 0) {
    if (this.isMuted) {
      this.triggerHaptic('light');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const noteIdx = Math.min(comboIndex, this.pentatonicScale.length - 1);
    const freq = this.pentatonicScale[noteIdx];

    // Dual oscillator for rich marimba chime
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.35);
    osc2.stop(t + 0.35);

    this.triggerHaptic('light');
  }

  /** Soft rubbery thud & error wobble */
  playBlocked() {
    if (this.isMuted) {
      this.triggerHaptic('error');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.15);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.15);

    this.triggerHaptic('error');
  }

  /** Star filling chime */
  playStarPing(index = 0) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
    const freq = freqs[index % freqs.length] || 523.25;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.4);
  }

  /** Victory celebration fanfare */
  playVictory() {
    if (this.isMuted) {
      this.triggerHaptic('success');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const chords = [523.25, 659.25, 783.99, 1046.50]; // C5 major arpeggio
    chords.forEach((freq, idx) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + 0.5);
      }, idx * 100);
    });

    this.triggerHaptic('success');
  }

  /** Shimmering upgrade chime */
  playUpgrade() {
    if (this.isMuted) {
      this.triggerHaptic('medium');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(1200, t + 0.25);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.25);

    this.triggerHaptic('medium');
  }

  /** Lucky Wheel mechanical click tick */
  playSpinTick() {
    if (this.isMuted) {
      this.triggerHaptic('light');
      return;
    }
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.03);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.03);

    this.triggerHaptic('light');
  }

  /** Native haptics with a Web Vibration fallback. */
  triggerHaptic(type = 'light') {
    if (!this.hapticsEnabled) return;

    if (Capacitor.isNativePlatform()) {
      const nativeFeedback =
        type === 'error'
          ? Haptics.notification({ type: NotificationType.Error })
          : type === 'success'
            ? Haptics.notification({ type: NotificationType.Success })
            : Haptics.impact({
                style: type === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light
              });

      nativeFeedback.catch(() => this.triggerWebHaptic(type));
      return;
    }

    this.triggerWebHaptic(type);
  }

  triggerWebHaptic(type) {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;
    try {
      if (type === 'light') navigator.vibrate(10);
      else if (type === 'medium') navigator.vibrate(25);
      else if (type === 'error') navigator.vibrate([30, 40, 30]);
      else if (type === 'success') navigator.vibrate([15, 30, 25, 30, 40]);
    } catch (e) {}
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }
}

export const soundEngine = new SoundEngine();
