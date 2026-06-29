/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Sound Synthesizer using Web Audio API to avoid CORS or missing file issues
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Play a countdown beep sound (sine wave beep)
export function playBeep(freq = 800, duration = 0.1) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context beep failed", e);
  }
}

// Play a physical camera shutter sound (white noise burst + resonant click)
export function playShutterSound() {
  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 0.25; // 0.25 seconds
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Fill buffer with white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;

    // Filter white noise to make it clicky
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.Q.setValueAtTime(3, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Add an extra high-pitched mechanical click at the very start
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "triangle";
    clickOsc.frequency.setValueAtTime(2500, ctx.currentTime);
    clickOsc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.04);

    clickGain.gain.setValueAtTime(0.3, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);

    // Play both
    noiseNode.start();
    clickOsc.start();
    clickOsc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.warn("Audio Context shutter sound failed", e);
  }
}

// Play a vintage printing/whirring sound (modulated low-frequency buzz)
export function playPrintSound() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modGain = ctx.createGain();
    const gainNode = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(65, ctx.currentTime); // Low hum

    modulator.type = "sine";
    modulator.frequency.setValueAtTime(15, ctx.currentTime); // Low vibrato for mechanical feel
    modGain.gain.setValueAtTime(20, ctx.currentTime);

    // Apply low-pass filter to make it sound muffled inside a machine
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(300, ctx.currentTime);

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime + 1.8);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 2.0); // fade out at 2s

    modulator.connect(modGain);
    modGain.connect(osc.frequency);
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    modulator.start();
    osc.start();
    modulator.stop(ctx.currentTime + 2.0);
    osc.stop(ctx.currentTime + 2.0);
  } catch (e) {
    console.warn("Audio Context print sound failed", e);
  }
}
