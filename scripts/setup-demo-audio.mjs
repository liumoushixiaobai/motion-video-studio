#!/usr/bin/env node
/**
 * Synthesizes a clean, 100% royalty-free 120 BPM minimalist ambient pulse track
 * (`demo-120bpm.wav`, 24s, 48kHz stereo) using pure Node PCM math (zero external audio copyrights!)
 * and writes it into both bundled demo video projects so `npm run studio` and `npm run render:*`
 * work immediately out-of-the-box with full BGM + CC0 SFX mixing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TARGETS = [
  path.join(ROOT, 'videos', 'demo-hongren-zhedaicun', 'audio', 'demo-120bpm.wav'),
  path.join(ROOT, 'videos', 'demo-apple-minimal-flow', 'audio', 'demo-120bpm.wav'),
];

function generateDemoPulseWav({ durationSec = 30, sampleRate = 48000, bpm = 120 } = {}) {
  const numChannels = 2;
  const totalSamples = Math.floor(durationSec * sampleRate);
  const dataBytes = totalSamples * numChannels * 2;
  const buf = Buffer.alloc(44 + dataBytes);

  // Standard RIFF/WAVE PCM16 header
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * 2, 28);
  buf.writeUInt16LE(numChannels * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  const beatSec = 60 / bpm; // 0.50s
  // Pentatonic minor / serene minimalist chord cycle (D minor 9 / C major 9)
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

    // 1. Soft 120 BPM sub kick pulse on beats 0 & 2
    let kick = 0;
    if (beatIdx % 2 === 0 && beatPhase < 0.35) {
      const env = Math.exp(-beatPhase * 15);
      const freq = 110 * Math.exp(-beatPhase * 18) + 46;
      kick = Math.sin(2 * Math.PI * freq * (beatPhase * beatSec)) * env * 0.28;
    }

    // 2. Crisp minimalist woodblock / tick on off-beats
    let tick = 0;
    if (beatPhase < 0.06) {
      const accent = beatIdx % 4 === 0 ? 0.08 : 0.045;
      tick = Math.sin(2 * Math.PI * (beatIdx % 4 === 0 ? 880 : 660) * t) * Math.exp(-beatPhase * 65) * accent;
    }

    // 3. Warm minimalist stereo pad + gentle harmonic shimmer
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

    // Global gentle fade-in / fade-out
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

const wavBuf = generateDemoPulseWav();
for (const outPath of TARGETS) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, wavBuf);
  console.log(`✓ Generated royalty-free 120 BPM demo track: ${path.relative(ROOT, outPath)} (${(wavBuf.length / 1048576).toFixed(2)} MB)`);
}
