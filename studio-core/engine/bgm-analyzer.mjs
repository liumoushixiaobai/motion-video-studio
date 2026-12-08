/**
 * BGM Rhythm & Energy Analyzer (Step ④: 节奏定 BGM)
 * Decodes any MP3/WAV/M4A into mono PCM via ffmpeg-static, computes 0.25s RMS energy
 * envelope, detects Drop peaks, Breakdown/Silence valleys, and estimates/verifies BPM
 * + beat grid.
 *
 * Usage:
 *   node engine/bgm-analyzer.mjs <audioPath> [--bpm 120] [--window 0.25]
 */
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);

export function resolveFfmpegPath() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  try {
    const bin = require('ffmpeg-static');
    if (bin && fs.existsSync(bin)) return bin;
  } catch {
    // Fall back to system PATH ffmpeg
  }
  return 'ffmpeg';
}

function decodeMonoFloatPcm(audioPath, sampleRate = 22050) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(audioPath)) {
      reject(new Error(`Audio file not found: ${audioPath}`));
      return;
    }
    const ffmpeg = resolveFfmpegPath();
    const args = [
      '-v', 'error',
      '-i', audioPath,
      '-ac', '1',
      '-ar', String(sampleRate),
      '-f', 'f32le',
      'pipe:1',
    ];
    const child = spawn(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const chunks = [];
    let stderr = '';

    child.stdout.on('data', (d) => chunks.push(d));
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`FFmpeg decode failed (${code}): ${stderr.trim()}`));
        return;
      }
      const buf = Buffer.concat(chunks);
      const count = Math.floor(buf.byteLength / 4);
      const samples = new Float32Array(buf.buffer, buf.byteOffset, count);
      resolve(samples);
    });
  });
}

function estimateBpmAndOffset(samples, sampleRate, hintBpm) {
  // Compute short-window (10ms) RMS novelty curve for onset autocorrelation
  const hop = Math.round(sampleRate * 0.01); // 100 Hz envelope rate
  const envRate = sampleRate / hop;
  const nFrames = Math.floor(samples.length / hop);
  if (nFrames < 50) {
    return {
      bpm: hintBpm || 120,
      confidence: 0.2,
      beatOffsetSec: 0,
    };
  }

  const rms = new Float32Array(nFrames);
  for (let i = 0; i < nFrames; i++) {
    let sum = 0;
    const base = i * hop;
    for (let j = 0; j < hop; j++) {
      const s = samples[base + j];
      sum += s * s;
    }
    rms[i] = Math.sqrt(sum / hop);
  }

  // Positive first-order difference = percussive onset flux
  const onset = new Float32Array(nFrames);
  for (let i = 1; i < nFrames; i++) {
    const diff = rms[i] - rms[i - 1];
    onset[i] = diff > 0 ? diff : 0;
  }

  // Normalize onset curve
  let mean = 0;
  for (let i = 0; i < nFrames; i++) mean += onset[i];
  mean /= nFrames;
  let std = 0;
  for (let i = 0; i < nFrames; i++) {
    const d = onset[i] - mean;
    std += d * d;
  }
  std = Math.sqrt(std / nFrames) || 1;
  for (let i = 0; i < nFrames; i++) {
    onset[i] = Math.max(0, (onset[i] - mean) / std);
  }

  // Search BPM range [72..172] via lag autocorrelation (cap analysis at 90s for speed)
  const analyzeLen = Math.min(nFrames, Math.round(envRate * 90));
  const minBpm = 72;
  const maxBpm = 172;
  const scores = [];

  for (let bpm = minBpm; bpm <= maxBpm; bpm++) {
    const lag = Math.round((60 / bpm) * envRate);
    const lag2 = lag * 2;
    let corr = 0;
    let count = 0;
    for (let i = 0; i < analyzeLen - lag2; i++) {
      corr += onset[i] * (onset[i + lag] + 0.5 * onset[i + lag2]);
      count++;
    }
    let score = count > 0 ? corr / count : 0;
    // Slight perceptual prior toward 95..145 BPM typical for Douyin cuts
    const prior = Math.exp(-Math.pow((bpm - 122) / 38, 2));
    score *= 0.8 + 0.2 * prior;
    if (hintBpm && hintBpm > 0) {
      // Gentle boost near hintBpm (or half/double)
      const dist = Math.min(
        Math.abs(bpm - hintBpm),
        Math.abs(bpm - hintBpm * 2),
        Math.abs(bpm - hintBpm * 0.5)
      );
      if (dist <= 3) score *= 1.28;
    }
    scores.push({ bpm, score });
  }

  scores.sort((a, b) => b.score - a.score);
  const top = scores[0] || { bpm: 120, score: 0 };
  const median = scores[Math.floor(scores.length / 2)]?.score || 0.001;
  const confidence = Math.max(0.1, Math.min(0.99, (top.score - median) / (top.score + 0.001)));

  let finalBpm = top.bpm;
  if (hintBpm && Math.abs(finalBpm - hintBpm) <= 2) {
    finalBpm = hintBpm;
  }

  // Estimate phase offset by maximizing onset energy on beat grid
  const beatPeriodFrames = (60 / finalBpm) * envRate;
  const steps = Math.max(10, Math.round(beatPeriodFrames));
  let bestPhase = 0;
  let bestEnergy = -1;
  for (let p = 0; p < steps; p++) {
    let e = 0;
    let hits = 0;
    for (let f = p; f < analyzeLen; f += beatPeriodFrames) {
      const idx = Math.round(f);
      if (idx < analyzeLen) {
        e += onset[idx];
        hits++;
      }
    }
    const avg = hits > 0 ? e / hits : 0;
    if (avg > bestEnergy) {
      bestEnergy = avg;
      bestPhase = p;
    }
  }

  const beatOffsetSec = Number((bestPhase / envRate).toFixed(3));
  return {
    bpm: Number(finalBpm.toFixed(2)),
    confidence: Number(confidence.toFixed(3)),
    beatOffsetSec,
  };
}

export async function analyzeBgm(audioPath, options = {}) {
  const sampleRate = 22050;
  const windowSec = Number(options.windowSec) || 0.25;
  const hintBpm = options.hintBpm ? Number(options.hintBpm) : undefined;

  const absPath = path.resolve(audioPath);
  const samples = await decodeMonoFloatPcm(absPath, sampleRate);
  const durationSec = Number((samples.length / sampleRate).toFixed(3));

  // 1. Compute 0.25s RMS energy envelope
  const winSamples = Math.max(1, Math.round(sampleRate * windowSec));
  const numWindows = Math.max(1, Math.ceil(samples.length / winSamples));
  const rawRms = [];
  let maxRms = 0.0001;

  for (let w = 0; w < numWindows; w++) {
    const start = w * winSamples;
    const end = Math.min(samples.length, start + winSamples);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const val = Math.sqrt(sumSq / Math.max(1, end - start));
    if (val > maxRms) maxRms = val;
    rawRms.push(val);
  }

  const energyCurve = rawRms.map((v) => Number(Math.min(1, v / maxRms).toFixed(4)));
  const envelope = energyCurve.map((energy, i) => ({
    t: Number((i * windowSec).toFixed(2)),
    energy,
  }));

  // 2. Detect Drop timestamps (sharp upward jump from valley/build into sustained high energy)
  const drops = [];
  const lookback = Math.max(2, Math.round(1.5 / windowSec));
  const lookahead = Math.max(2, Math.round(1.5 / windowSec));
  for (let i = lookback; i < energyCurve.length - lookahead; i++) {
    let prevAvg = 0;
    for (let k = i - lookback; k < i; k++) prevAvg += energyCurve[k];
    prevAvg /= lookback;

    let nextAvg = 0;
    for (let k = i; k < i + lookahead; k++) nextAvg += energyCurve[k];
    nextAvg /= lookahead;

    const delta = nextAvg - prevAvg;
    const t = Number((i * windowSec).toFixed(2));
    if (nextAvg >= 0.62 && delta >= 0.16 && energyCurve[i] >= 0.58) {
      const prevDrop = drops[drops.length - 1];
      if (!prevDrop || t - prevDrop.t >= 3.5) {
        drops.push({
          t,
          energy: Number(nextAvg.toFixed(3)),
          jump: Number(delta.toFixed(3)),
        });
      } else if (delta > prevDrop.jump) {
        drops[drops.length - 1] = {
          t,
          energy: Number(nextAvg.toFixed(3)),
          jump: Number(delta.toFixed(3)),
        };
      }
    }
  }

  // 3. Detect quiet breakdowns / silence valleys (continuous regions < 0.28 energy for >= 1s)
  const valleys = [];
  const minValleyWindows = Math.max(2, Math.round(1.0 / windowSec));
  let vStart = -1;
  for (let i = 0; i <= energyCurve.length; i++) {
    const isLow = i < energyCurve.length && energyCurve[i] < 0.28;
    if (isLow && vStart === -1) {
      vStart = i;
    } else if (!isLow && vStart !== -1) {
      const len = i - vStart;
      if (len >= minValleyWindows) {
        let minE = 1;
        for (let k = vStart; k < i; k++) minE = Math.min(minE, energyCurve[k]);
        valleys.push({
          startSec: Number((vStart * windowSec).toFixed(2)),
          endSec: Number((i * windowSec).toFixed(2)),
          durationSec: Number((len * windowSec).toFixed(2)),
          minEnergy: Number(minE.toFixed(3)),
          isSilence: minE < 0.06,
        });
      }
      vStart = -1;
    }
  }

  // 4. Estimate / verify BPM & beat grid
  const rhythm = estimateBpmAndOffset(samples, sampleRate, hintBpm);
  const secPerBeat = 60 / rhythm.bpm;
  const beatGrid = [];
  for (let t = rhythm.beatOffsetSec; t <= durationSec; t += secPerBeat) {
    beatGrid.push(Number(t.toFixed(3)));
  }

  // 5. Recommend best 20s / 30s high-energy slice window
  const recommendSlice = (targetSec) => {
    const winCount = Math.min(energyCurve.length, Math.max(1, Math.round(targetSec / windowSec)));
    let bestStartIdx = 0;
    let bestScore = -1;
    for (let i = 0; i <= energyCurve.length - winCount; i++) {
      let sum = 0;
      let peak = 0;
      for (let k = i; k < i + winCount; k++) {
        sum += energyCurve[k];
        if (energyCurve[k] > peak) peak = energyCurve[k];
      }
      const avg = sum / winCount;
      const hasDrop = drops.some((d) => d.t >= i * windowSec && d.t <= (i + winCount) * windowSec);
      const score = avg * 0.7 + peak * 0.3 + (hasDrop ? 0.12 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestStartIdx = i;
      }
    }
    const startSec = Number((bestStartIdx * windowSec).toFixed(2));
    return {
      startSec,
      endSec: Number(Math.min(durationSec, startSec + targetSec).toFixed(2)),
      durationSec: Number(Math.min(targetSec, durationSec - startSec).toFixed(2)),
    };
  };

  return {
    file: absPath,
    filename: path.basename(absPath),
    durationSec,
    windowSec,
    bpm: rhythm.bpm,
    hintBpm: hintBpm ?? null,
    bpmConfidence: rhythm.confidence,
    beatOffsetSec: rhythm.beatOffsetSec,
    secPerBeat: Number(secPerBeat.toFixed(4)),
    totalBeats: beatGrid.length,
    drops,
    valleys,
    recommendedSlices: {
      sec20: recommendSlice(20),
      sec30: recommendSlice(30),
    },
    energyCurve,
    envelope,
    beatGrid,
  };
}

// CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const audioPath = args.find((a) => !a.startsWith('--'));
  const bpmIdx = args.indexOf('--bpm');
  const winIdx = args.indexOf('--window');
  const outIdx = args.indexOf('--out');

  if (!audioPath) {
    console.error('Usage: node bgm-analyzer.mjs <audioPath> [--bpm 120] [--window 0.25] [--out analysis.json]');
    process.exit(1);
  }

  const hintBpm = bpmIdx !== -1 ? Number(args[bpmIdx + 1]) : undefined;
  const windowSec = winIdx !== -1 ? Number(args[winIdx + 1]) : 0.25;
  const outFile = outIdx !== -1 ? args[outIdx + 1] : null;

  analyzeBgm(audioPath, { hintBpm, windowSec })
    .then((result) => {
      const json = JSON.stringify(result, null, 2);
      if (outFile) {
        fs.writeFileSync(path.resolve(outFile), json, 'utf8');
        console.log(`✓ Saved BGM analysis to ${outFile}`);
      } else {
        process.stdout.write(json + '\n');
      }
    })
    .catch((err) => {
      console.error('[bgm-analyzer error]', err.message);
      process.exit(1);
    });
}
