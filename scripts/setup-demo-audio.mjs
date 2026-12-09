#!/usr/bin/env node
/**
 * Synthesizes clean, 100% royalty-free demo soundtracks using pure Node PCM math
 * (zero external audio copyrights!) and writes them into all bundled demo video projects
 * so `npm run studio*` and `npm run render:*` work immediately out-of-the-box with full
 * BGM + CC0 SFX mixing:
 *
 *   1. `demo-120bpm.wav` (30s, 120 BPM) — minimalist ambient pulse for `demo-hongren-zhedaicun`
 *      and `demo-apple-minimal-flow`.
 *   2. `demo-100bpm-eastern-electronic.wav` (60s, 100.000 BPM, 96-beat dramatic arc) —
 *      Hirajoshi Koto plucks -> Taiko war drums -> 4-beat Shamisen solo riser -> Future-Bass
 *      808 Drop -> clean tech-minimal outro for `demo-showcase-trailer`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TARGETS_120 = [
  path.join(ROOT, 'videos', 'demo-hongren-zhedaicun', 'audio', 'demo-120bpm.wav'),
  path.join(ROOT, 'videos', 'demo-apple-minimal-flow', 'audio', 'demo-120bpm.wav'),
];

const TARGET_SHOWCASE_100 = path.join(
  ROOT,
  'videos',
  'demo-showcase-trailer',
  'audio',
  'demo-100bpm-eastern-electronic.wav'
);

function createWavBuffer(totalSamples, sampleRate = 48000, numChannels = 2) {
  const dataBytes = totalSamples * numChannels * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * 2, 28);
  buf.writeUInt16LE(numChannels * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  return buf;
}

function generateDemoPulseWav({ durationSec = 30, sampleRate = 48000, bpm = 120 } = {}) {
  const totalSamples = Math.floor(durationSec * sampleRate);
  const buf = createWavBuffer(totalSamples, sampleRate, 2);

  const beatSec = 60 / bpm; // 0.50s
  const bassNotes = [73.42, 65.41, 58.27, 65.41]; // D2, C2, Bb1, C2
  const padChords = [
    [293.66, 349.23, 440.0, 523.25], // Dm7
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [233.08, 293.66, 349.23, 440.0], // Bbmaj7
    [261.63, 329.63, 392.0, 440.0],  // C6
  ];

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const beatFloat = t / beatSec;
    const beatIdx = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIdx;
    const barIdx = Math.floor(beatIdx / 4) % 4;

    let kick = 0;
    if (beatIdx % 2 === 0 && beatPhase < 0.35) {
      const env = Math.exp(-beatPhase * 15);
      const freq = 110 * Math.exp(-beatPhase * 18) + 46;
      kick = Math.sin(2 * Math.PI * freq * (beatPhase * beatSec)) * env * 0.28;
    }

    let tick = 0;
    if (beatPhase < 0.06) {
      const accent = beatIdx % 4 === 0 ? 0.08 : 0.045;
      tick = Math.sin(2 * Math.PI * (beatIdx % 4 === 0 ? 880 : 660) * t) * Math.exp(-beatPhase * 65) * accent;
    }

    const bassFreq = bassNotes[barIdx];
    const bass = Math.sin(2 * Math.PI * bassFreq * t) * 0.14;
    const chord = padChords[barIdx];
    const padEnv = 0.72 + 0.28 * Math.sin(2 * Math.PI * (t / 4));
    let padL = 0;
    let padR = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      padL += Math.sin(2 * Math.PI * f * t + c * 0.4) * 0.055;
      padR += Math.sin(2 * Math.PI * (f * 1.0025) * t + c * 0.9) * 0.055;
    }

    const fadeIn = Math.min(1, t / 0.4);
    const fadeOut = Math.min(1, (durationSec - t) / 0.8);
    const master = fadeIn * fadeOut;

    const sampleL = Math.max(-0.95, Math.min(0.95, (kick + tick + bass + padL * padEnv) * master));
    const sampleR = Math.max(-0.95, Math.min(0.95, (kick + tick + bass + padR * padEnv) * master));

    buf.writeInt16LE(Math.round(sampleL * 32767), offset);
    buf.writeInt16LE(Math.round(sampleR * 32767), offset + 2);
    offset += 4;
  }

  return buf;
}

/**
 * Deterministic PRNG for snare/hi-hat/pluck transient texture.
 */
function makeRng(seed = 20261209) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/**
 * 100.000 BPM Eastern-Electronic / Koto-Future-Bass showcase track (60s, 48kHz stereo)
 * Choreographed to match the exact 96-beat (57.60s) structure of `demo-showcase-trailer`:
 *   - Beats  0..32 (0.00s - 19.20s): Zen D-Hirajoshi Koto plucks + airy drone + rising Taiko pulse
 *   - Beats 32..60 (19.20s - 36.00s): Driving Taiko/Trap war drums + bass + heroic Koto melody
 *   - Beats 60..64 (36.00s - 38.40s): 4-beat rapid Shamisen solo cascade + pitch riser + pre-drop gap
 *   - Beats 64..74 (38.40s - 44.40s): Nuclear 808 + Future-Bass supersaw Drop + half-beat Koto lead
 *   - Beats 74..96 (44.40s - 57.60s): Clean tech-minimal groove -> warm sustained Koto chord finale
 */
function generateShowcaseEasternWav({ durationSec = 60, sampleRate = 48000, bpm = 100 } = {}) {
  const totalSamples = Math.floor(durationSec * sampleRate);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  const rng = makeRng(420100);
  const beatSec = 60 / bpm; // exact 0.600s

  // Helper: add stereo plucked Koto / Shamisen note with realistic harmonic decay & string body
  function addPluck(startSec, freq, durSec, amp, pan = 0, bright = 1.0, sharp = false) {
    const startIdx = Math.floor(startSec * sampleRate);
    const len = Math.min(totalSamples - startIdx, Math.floor(durSec * sampleRate));
    if (startIdx < 0 || len <= 0) return;
    const gL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const gR = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    const decayBase = sharp ? 7.8 : 4.2;
    for (let i = 0; i < len; i++) {
      const dt = i / sampleRate;
      const attack = dt < 0.004 ? dt / 0.004 : 1;
      // Slight pitch bend downward right after pluck (authentic koto string tension)
      const bend = 1 + (sharp ? 0.022 : 0.012) * Math.exp(-dt * 42);
      const w = 2 * Math.PI * freq * bend * dt;
      const h1 = Math.sin(w) * Math.exp(-dt * decayBase);
      const h2 = Math.sin(w * 2) * Math.exp(-dt * (decayBase * 1.7)) * 0.48 * bright;
      const h3 = Math.sin(w * 3) * Math.exp(-dt * (decayBase * 2.6)) * 0.24 * bright;
      const h4 = Math.sin(w * 4.02) * Math.exp(-dt * (decayBase * 3.8)) * 0.14 * bright;
      const transient = dt < 0.012 ? rng() * Math.exp(-dt * 280) * (sharp ? 0.28 : 0.15) : 0;
      const v = (h1 + h2 + h3 + h4 + transient) * attack;
      left[startIdx + i] += v * gL;
      right[startIdx + i] += v * gR;
    }
  }

  // Helper: punchy Taiko / 808 Kick
  function addKick(startSec, amp = 0.52, subTail = 0.34, startHz = 155, endHz = 44) {
    const startIdx = Math.floor(startSec * sampleRate);
    const len = Math.min(totalSamples - startIdx, Math.floor((subTail + 0.12) * sampleRate));
    if (startIdx < 0 || len <= 0) return;
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const dt = i / sampleRate;
      const freq = endHz + (startHz - endHz) * Math.exp(-dt * 32);
      phase += (2 * Math.PI * freq) / sampleRate;
      const env = Math.exp(-dt / subTail) * (dt < 0.002 ? dt / 0.002 : 1);
      const click = dt < 0.008 ? Math.sin(2 * Math.PI * 1200 * dt) * Math.exp(-dt * 350) * 0.22 : 0;
      const v = Math.tanh((Math.sin(phase) * 1.25 + click) * env) * amp;
      left[startIdx + i] += v;
      right[startIdx + i] += v;
    }
  }

  // Helper: crisp Trap Snare / Taiko Rim
  function addSnare(startSec, amp = 0.32, bodyHz = 210, snap = 1.0) {
    const startIdx = Math.floor(startSec * sampleRate);
    const len = Math.min(totalSamples - startIdx, Math.floor(0.24 * sampleRate));
    if (startIdx < 0 || len <= 0) return;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const dt = i / sampleRate;
      const noise = rng();
      lp = lp * 0.35 + noise * 0.65;
      const hpNoise = noise - lp * 0.4;
      const body = Math.sin(2 * Math.PI * (bodyHz * Math.exp(-dt * 12) + 110) * dt) * Math.exp(-dt * 22);
      const crack = hpNoise * Math.exp(-dt * 17) * snap;
      const v = (body * 0.5 + crack * 0.85) * amp;
      left[startIdx + i] += v * 0.96;
      right[startIdx + i] += v * 1.04;
    }
  }

  // Helper: tight metallic hi-hat / shaker
  function addHat(startSec, amp = 0.09, open = false, pan = 0.15) {
    const startIdx = Math.floor(startSec * sampleRate);
    const dur = open ? 0.22 : 0.055;
    const len = Math.min(totalSamples - startIdx, Math.floor(dur * sampleRate));
    if (startIdx < 0 || len <= 0) return;
    const gL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const gR = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const dt = i / sampleRate;
      const n = rng();
      const hp = n - prev * 0.82;
      prev = n;
      const env = Math.exp(-dt * (open ? 14 : 68));
      const v = hp * env;
      left[startIdx + i] += v * gL;
      right[startIdx + i] += v * gR;
    }
  }

  // Helper: wide Future-Bass Supersaw chord stab with sidechain pump
  function addSupersawChord(startSec, freqs, durSec, amp = 0.24) {
    const startIdx = Math.floor(startSec * sampleRate);
    const len = Math.min(totalSamples - startIdx, Math.floor(durSec * sampleRate));
    if (startIdx < 0 || len <= 0) return;
    const detunes = [-0.011, -0.004, 0, 0.0045, 0.0115];
    for (let i = 0; i < len; i++) {
      const dt = i / sampleRate;
      const beatFrac = (dt % beatSec) / beatSec;
      const sidechain = 0.25 + 0.75 * Math.min(1, beatFrac * 3.2);
      const env = Math.min(1, dt / 0.018) * Math.min(1, (durSec - dt) / 0.08) * sidechain;
      let sumL = 0;
      let sumR = 0;
      for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
        const base = freqs[fIdx];
        for (let d = 0; d < detunes.length; d++) {
          const f = base * (1 + detunes[d]);
          const p = (f * dt) % 1;
          const saw = 2 * p - 1;
          // Soft lowpass flavor via fundamental blend
          const tone = saw * 0.55 + Math.sin(2 * Math.PI * f * dt) * 0.45;
          if (d % 2 === 0) sumL += tone;
          else sumR += tone;
        }
      }
      const norm = (amp * env) / (freqs.length * 2.8);
      left[startIdx + i] += sumL * norm;
      right[startIdx + i] += sumR * norm;
    }
  }

  // D Hirajoshi / Yo Japanese Pentatonic scale frequencies (Hz):
  // D3=146.83, E3=164.81, F3=174.61, A3=220.00, Bb3=233.08
  // D4=293.66, E4=329.63, F4=349.23, A4=440.00, Bb4=466.16
  // D5=587.33, E5=659.25, F5=698.46, A5=880.00
  const KOTO_ZEN_PATTERN = [
    [0.0, 293.66], [0.5, 440.0], [1.0, 349.23], [1.5, 466.16],
    [2.0, 587.33], [2.5, 440.0], [3.0, 349.23], [3.5, 329.63],
    [4.0, 293.66], [4.5, 349.23], [5.0, 440.0], [5.5, 587.33],
    [6.0, 698.46], [6.5, 587.33], [7.0, 466.16], [7.5, 440.0],
  ];

  // 1) Continuous warm sub/drone bed across the 60s arc
  const bassProgression = [73.42, 58.27, 65.41, 73.42]; // D2, Bb1, C2, D2
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const beat = t / beatSec;
    if (beat >= 63.6 && beat < 64.0) continue; // dramatic silence breath right before Drop!
    const bar = Math.floor(beat / 4) % 4;
    const fBass = bassProgression[bar];

    // Section energy shaping
    let droneAmp = 0.08;
    if (beat >= 32 && beat < 60) droneAmp = 0.14;
    else if (beat >= 60 && beat < 63.6) droneAmp = 0.1;
    else if (beat >= 64 && beat < 74) droneAmp = 0.22;
    else if (beat >= 74 && beat < 92) droneAmp = 0.12;
    else if (beat >= 92) droneAmp = 0.07;

    const sub = Math.sin(2 * Math.PI * fBass * t) * droneAmp;
    const fifth = Math.sin(2 * Math.PI * (fBass * 3) * t + Math.sin(t * 1.4) * 0.4) * (droneAmp * 0.25);
    const shimmerL = Math.sin(2 * Math.PI * (fBass * 4) * t) * 0.03 * Math.sin(t * 0.7);
    const shimmerR = Math.sin(2 * Math.PI * (fBass * 4.006) * t) * 0.03 * Math.cos(t * 0.7);

    // Rising pitch sweep during Act 09 (Beats 60..63.6)
    let riser = 0;
    if (beat >= 60 && beat < 63.6) {
      const rp = (beat - 60) / 3.6;
      const rFreq = 220 * Math.pow(4.8, rp);
      riser = (Math.sin(2 * Math.PI * rFreq * t) * 0.11 + rng() * 0.08 * rp) * rp;
    }

    left[i] += sub + fifth + shimmerL + riser;
    right[i] += sub + fifth + shimmerR + riser;
  }

  // 2) Section A: Beats 0..32 (Zen Koto + emerging Taiko at Beat 16)
  for (let block = 0; block < 4; block++) {
    const baseBeat = block * 8;
    const octaveShift = block % 2 === 1 ? 1.0 : 1.0;
    for (const [bOff, freq] of KOTO_ZEN_PATTERN) {
      const b = baseBeat + bOff;
      const pan = ((bOff * 2) % 2 === 0 ? -0.35 : 0.35);
      addPluck(b * beatSec, freq * octaveShift, 1.35, block >= 2 ? 0.26 : 0.22, pan, 1.0, false);
    }
    // Deep ceremonial Taiko punctuation
    addKick(baseBeat * beatSec, block >= 2 ? 0.48 : 0.34, 0.38, 130, 44);
    if (block >= 1) {
      addKick((baseBeat + 3.5) * beatSec, 0.32, 0.28, 120, 48);
      addSnare((baseBeat + 4) * beatSec, 0.2, 230, 0.65);
    }
    if (block >= 2) {
      for (let h = 0; h < 8; h++) {
        addHat((baseBeat + h + 0.5) * beatSec, 0.075, h % 4 === 3, h % 2 === 0 ? -0.25 : 0.25);
      }
      addKick((baseBeat + 6) * beatSec, 0.42, 0.3, 140, 46);
    }
  }

  // 3) Section B: Beats 32..60 (War Drums + Energetic Koto Hook + Trap Grooves)
  const WAR_KOTO = [
    [0.0, 587.33], [0.5, 440.0], [1.0, 466.16], [1.5, 587.33],
    [2.0, 698.46], [2.5, 587.33], [3.0, 466.16], [3.5, 440.0],
  ];
  for (let b = 32; b < 60; b++) {
    const inBar = b % 4;
    if (inBar === 0 || inBar === 2) addKick(b * beatSec, 0.56, 0.34, 160, 44);
    if (inBar === 3) addKick((b + 0.5) * beatSec, 0.42, 0.26, 145, 46);
    if (inBar === 1 || inBar === 3) addSnare(b * beatSec, 0.34, 215, 1.05);
    // Crisp 16th-note trap hi-hats
    for (let s = 0; s < 4; s++) {
      addHat((b + s * 0.25) * beatSec, s === 0 ? 0.1 : 0.055, s === 2 && inBar === 3, (s % 2 ? 0.3 : -0.3));
    }
  }
  for (let barStart = 32; barStart < 60; barStart += 4) {
    for (const [bOff, freq] of WAR_KOTO) {
      const b = barStart + bOff;
      if (b < 60) {
        addPluck(b * beatSec, freq, 0.85, 0.26, (bOff % 1 === 0 ? -0.28 : 0.28), 1.25, true);
        addPluck(b * beatSec, freq * 0.5, 0.65, 0.14, 0, 0.7, false);
      }
    }
  }

  // 4) Section C: Beats 60..64 (Act 09 — 4-Beat Solo Shamisen Cascade + Accelerating Snare Roll!)
  const SHAMISEN_RUN = [293.66, 349.23, 440.0, 466.16, 587.33, 698.46, 880.0, 932.33, 1174.66];
  // 16th-note rapid shamisen cascade across beats 60..63.5
  for (let step = 0; step < 14; step++) {
    const b = 60 + step * 0.25;
    const freq = SHAMISEN_RUN[Math.min(SHAMISEN_RUN.length - 1, Math.floor((step / 14) * SHAMISEN_RUN.length))];
    addPluck(b * beatSec, freq, 0.45, 0.32 + step * 0.01, (step % 2 ? 0.35 : -0.35), 1.45, true);
  }
  // Accelerating snare roll: 1/2 -> 1/4 -> 1/8
  for (let k = 0; k < 4; k++) addSnare((60 + k * 0.5) * beatSec, 0.22 + k * 0.04, 220, 1.0);
  for (let k = 0; k < 6; k++) addSnare((62 + k * 0.25) * beatSec, 0.32 + k * 0.03, 240 + k * 15, 1.15);

  // 5) Section D: Beats 64..74 (Act 10 — NUCLEAR DROP! 20-style montage!)
  const DROP_CHORDS = [
    [293.66, 349.23, 440.0, 587.33], // Dm
    [233.08, 293.66, 349.23, 466.16], // Bb
    [261.63, 329.63, 392.0, 523.25], // C
    [220.0, 293.66, 349.23, 440.0], // Dm/A
    [293.66, 440.0, 587.33, 698.46], // Dm high
  ];
  for (let c = 0; c < 5; c++) {
    addSupersawChord((64 + c * 2) * beatSec, DROP_CHORDS[c], 2 * beatSec, 0.32);
  }
  for (let b = 64; b < 74; b++) {
    // Heavy 808 + snare on every half-bar + half-beat slicing Koto lead matching the 20 rapid cuts!
    addKick(b * beatSec, 0.68, 0.42, 175, 42);
    if ((b - 64) % 2 === 1) {
      addSnare(b * beatSec, 0.44, 200, 1.25);
    } else {
      addKick((b + 0.75) * beatSec, 0.46, 0.24, 150, 46);
    }
    for (let s = 0; s < 4; s++) {
      addHat((b + s * 0.25) * beatSec, 0.11, s === 2, (s % 2 ? 0.4 : -0.4));
    }
    const leadFreqA = SHAMISEN_RUN[(b * 2) % 7 + 2];
    const leadFreqB = SHAMISEN_RUN[(b * 2 + 3) % 7 + 2];
    addPluck(b * beatSec, leadFreqA, 0.38, 0.3, -0.3, 1.5, true);
    addPluck((b + 0.5) * beatSec, leadFreqB, 0.38, 0.28, 0.3, 1.5, true);
  }

  // 6) Section E: Beats 74..96 (Acts 11..14 — Clean Tech Hardware, 4-Step Guide, AI Pin, GitHub Outro)
  for (let b = 74; b < 92; b++) {
    const inBar = (b - 74) % 4;
    if (inBar === 0 || inBar === 2) addKick(b * beatSec, 0.44, 0.28, 135, 46);
    if (inBar === 1 || inBar === 3) addSnare(b * beatSec, 0.24, 230, 0.8);
    addHat((b + 0.5) * beatSec, 0.085, inBar === 3, (b % 2 ? 0.25 : -0.25));
    const patNote = KOTO_ZEN_PATTERN[(b * 2) % KOTO_ZEN_PATTERN.length][1];
    addPluck(b * beatSec, patNote, 0.9, 0.22, -0.22, 1.05, false);
    addPluck((b + 0.5) * beatSec, patNote * 1.5, 0.65, 0.13, 0.26, 1.0, false);
  }
  // Resonant GitHub Finale Koto Arpeggio Chord at Beat 90..96
  const FINALE_NOTES = [293.66, 349.23, 440.0, 587.33, 659.25, 880.0];
  FINALE_NOTES.forEach((f, idx) => {
    addPluck((90 + idx * 0.18) * beatSec, f, 3.6, 0.24, -0.45 + idx * 0.18, 1.15, false);
  });
  addKick(90 * beatSec, 0.5, 0.55, 130, 42);

  // Soft-clip master bus + clean fade in/out -> PCM16 WAV
  const buf = createWavBuffer(totalSamples, sampleRate, 2);
  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.15);
    const fadeOut = Math.min(1, (durationSec - t) / 1.0);
    const master = fadeIn * fadeOut;
    const sL = Math.tanh(left[i] * 0.95) * 0.92 * master;
    const sR = Math.tanh(right[i] * 0.95) * 0.92 * master;
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sL)) * 32767), offset);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sR)) * 32767), offset + 2);
    offset += 4;
  }
  return buf;
}

const wav120 = generateDemoPulseWav();
for (const outPath of TARGETS_120) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, wav120);
  console.log(
    `✓ Generated royalty-free 120 BPM demo track: ${path.relative(ROOT, outPath)} (${(wav120.length / 1048576).toFixed(2)} MB)`
  );
}

const wav100 = generateShowcaseEasternWav();
fs.mkdirSync(path.dirname(TARGET_SHOWCASE_100), { recursive: true });
fs.writeFileSync(TARGET_SHOWCASE_100, wav100);
console.log(
  `✓ Generated royalty-free 100 BPM Eastern-Electronic showcase track: ${path.relative(ROOT, TARGET_SHOWCASE_100)} (${(wav100.length / 1048576).toFixed(2)} MB)`
);
