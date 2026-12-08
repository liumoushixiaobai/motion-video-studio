/**
 * 48kHz Stereo FFmpeg Audio Mixer for Studio Projects.
 * Mixes project BGM + optional Voiceover + all compiled resolvedSfx WAV cues
 * from storyboard.json into .studio/audio_mix.wav (and optional stems).
 *
 * Usage:
 *   node cli/mix-audio.mjs <projectDir> [--stems] [--outDir <dir>]
 */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { compileTimeline } from '../engine/timeline-core.mjs';
import { resolveFfmpegPath } from '../engine/bgm-analyzer.mjs';
import { loadLibraryData, resolveSafeFilePath } from './server-api.mjs';

const __filename = fileURLToPath(import.meta.url);

function runFfmpeg(ffmpeg, args, label) {
  const res = spawnSync(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  if (res.status !== 0) {
    const errText = res.stderr ? res.stderr.toString().trim() : `exit ${res.status}`;
    throw new Error(`FFmpeg (${label}) failed: ${errText}`);
  }
}

export function mixProjectAudio(projectDir, options = {}) {
  const absProjectDir = path.resolve(projectDir);
  const storyboardPath = options.storyboardPath || path.join(absProjectDir, 'storyboard.json');
  if (!fs.existsSync(storyboardPath)) {
    throw new Error(`storyboard.json not found in ${absProjectDir}`);
  }

  const doc = JSON.parse(fs.readFileSync(storyboardPath, 'utf8'));
  const lib = loadLibraryData();
  const timeline = compileTimeline(doc, {
    styleKits: lib.styleKits,
    uiStyles: lib.uiStyles,
    sfxById: lib.sfxById,
    sfxRoot: lib.sfxRoot,
  });

  const durationSec = Math.max(0.5, timeline.durationSec);
  const outDir = options.outDir ? path.resolve(options.outDir) : path.join(absProjectDir, '.studio');
  fs.mkdirSync(outDir, { recursive: true });

  const outWav = path.join(outDir, options.outWavName || 'audio_mix.wav');
  const ffmpeg = resolveFfmpegPath();

  const rawBgm = doc?.audio?.bgmPath || doc?.audio?.bgm || '';
  const bgmAbs = rawBgm ? resolveSafeFilePath(rawBgm, absProjectDir) : null;
  const hasBgm = Boolean(bgmAbs && fs.existsSync(bgmAbs));

  const rawVo = doc?.audio?.voiceoverPath || '';
  const voAbs = rawVo ? resolveSafeFilePath(rawVo, absProjectDir) : null;
  const hasVo = Boolean(voAbs && fs.existsSync(voAbs));

  const bgmStartSec = Math.max(
    0,
    Number(doc?.audio?.bgmStartSec ?? doc?.audio?.sliceStartSec ?? 0) || 0
  );
  const bgmGainDb = typeof doc?.audio?.bgmGainDb === 'number' ? doc.audio.bgmGainDb : -3;
  const sfxMasterGainDb = typeof doc?.audio?.sfxGainDb === 'number' ? doc.audio.sfxGainDb : 0;
  const voGainDb = typeof doc?.audio?.voiceoverGainDb === 'number' ? doc.audio.voiceoverGainDb : 0;
  const fadeInSec = typeof doc?.audio?.fadeInSec === 'number' ? doc.audio.fadeInSec : 0.25;
  const fadeOutSec = typeof doc?.audio?.fadeOutSec === 'number' ? doc.audio.fadeOutSec : 0.65;

  const validSfx = timeline.resolvedSfx.filter((c) => c.absPath && fs.existsSync(c.absPath));

  // Helper to build an FFmpeg mix command given inputs
  const buildMix = ({ includeBgm, includeVo, includeSfx, targetWav, label }) => {
    const inputs = [];
    const filters = [];
    const mixLabels = [];

    // Always start with an exact-length 48kHz stereo silence bed so output duration is guaranteed
    inputs.push('-f', 'lavfi', '-t', String(durationSec), '-i', 'anullsrc=r=48000:cl=stereo');
    filters.push(`[0:a]aformat=sample_fmts=fltp:channel_layouts=stereo[bed]`);
    mixLabels.push('[bed]');
    let inputIdx = 1;

    if (includeBgm && hasBgm) {
      inputs.push('-ss', String(bgmStartSec), '-t', String(durationSec), '-i', bgmAbs);
      const fadeOutStart = Math.max(0, durationSec - fadeOutSec).toFixed(3);
      filters.push(
        `[${inputIdx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,` +
          `volume=${bgmGainDb}dB,` +
          `afade=t=in:st=0:d=${Math.min(fadeInSec, durationSec * 0.3).toFixed(3)},` +
          `afade=t=out:st=${fadeOutStart}:d=${Math.min(fadeOutSec, durationSec * 0.4).toFixed(3)}[bgm]`
      );
      mixLabels.push('[bgm]');
      inputIdx++;
    }

    if (includeVo && hasVo) {
      inputs.push('-t', String(durationSec), '-i', voAbs);
      filters.push(
        `[${inputIdx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${voGainDb}dB[vo]`
      );
      mixLabels.push('[vo]');
      inputIdx++;
    }

    if (includeSfx && validSfx.length > 0) {
      validSfx.forEach((cue, i) => {
        inputs.push('-i', cue.absPath);
        const ms = Math.max(0, Math.round(cue.atSec * 1000));
        const gain = (cue.gainDb ?? -6) + sfxMasterGainDb;
        filters.push(
          `[${inputIdx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,` +
            `volume=${gain}dB,adelay=${ms}|${ms}[s${i}]`
        );
        mixLabels.push(`[s${i}]`);
        inputIdx++;
      });
    }

    filters.push(
      `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,` +
        `alimiter=limit=0.92:attack=3:release=40,` +
        `atrim=0:${durationSec.toFixed(4)}[out]`
    );

    const args = [
      '-y',
      '-loglevel',
      'error',
      ...inputs,
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[out]',
      '-c:a',
      'pcm_s16le',
      '-ar',
      '48000',
      '-ac',
      '2',
      targetWav,
    ];
    runFfmpeg(ffmpeg, args, label);
  };

  // Full master mix
  buildMix({
    includeBgm: true,
    includeVo: true,
    includeSfx: true,
    targetWav: outWav,
    label: 'full_mix',
  });

  const result = {
    outWav,
    durationSec,
    hasBgm,
    bgmPath: bgmAbs,
    sfxCount: validSfx.length,
    stems: {},
  };

  if (options.stems) {
    const bgmStem = path.join(outDir, 'bgm_stem.wav');
    const sfxStem = path.join(outDir, 'sfx_stem.wav');
    buildMix({ includeBgm: true, includeVo: false, includeSfx: false, targetWav: bgmStem, label: 'bgm_stem' });
    buildMix({ includeBgm: false, includeVo: false, includeSfx: true, targetWav: sfxStem, label: 'sfx_stem' });
    result.stems = { bgmStem, sfxStem, fullMix: outWav };
    if (hasVo) {
      const voStem = path.join(outDir, 'voiceover_stem.wav');
      buildMix({ includeBgm: false, includeVo: true, includeSfx: false, targetWav: voStem, label: 'vo_stem' });
      result.stems.voStem = voStem;
    }
  }

  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const projectDir = args.find((a) => !a.startsWith('--'));
  const stems = args.includes('--stems');
  const outIdx = args.indexOf('--outDir');
  const outDir = outIdx !== -1 ? args[outIdx + 1] : undefined;

  if (!projectDir) {
    console.error('Usage: node cli/mix-audio.mjs <projectDir> [--stems] [--outDir <dir>]');
    process.exit(1);
  }

  try {
    const res = mixProjectAudio(projectDir, { stems, outDir });
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    console.error('[mix-audio error]', err.message);
    process.exit(1);
  }
}
