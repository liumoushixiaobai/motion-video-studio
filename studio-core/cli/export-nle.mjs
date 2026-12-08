/**
 * NLE Handoff Exporter (DaVinci Resolve / Final Cut Pro / Premiere / Jianying).
 * Exports:
 *  - Per-scene transparent overlay clips (ProRes 4444 .mov or VP9 alpha .webm)
 *  - Separate 48kHz audio stems (bgm_stem.wav, sfx_stem.wav, full_mix.wav)
 *  - Timecode + Chapter + SFX + AI Pin manifest (nle-manifest.json)
 *
 * Usage:
 *   node cli/export-nle.mjs <projectDir> [--format mov|webm] [--fps 30] [--outDir <dir>]
 */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import { compileTimeline } from '../engine/timeline-core.mjs';
import { resolveFfmpegPath } from '../engine/bgm-analyzer.mjs';
import { mixProjectAudio } from './mix-audio.mjs';
import { loadLibraryData, STUDIO_ROOT } from './server-api.mjs';

const __filename = fileURLToPath(import.meta.url);
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function formatTimecode(sec, fps) {
  const totalFrames = Math.round(Math.max(0, sec) * fps);
  const ff = totalFrames % fps;
  const totalSec = Math.floor(totalFrames / fps);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60) % 60;
  const hh = Math.floor(totalSec / 3600);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(hh)}:${p(mm)}:${p(ss)}:${p(ff)}`;
}

async function startTempViteServer(projectDir) {
  process.env.VSTUDIO_PROJECT_DIR = path.resolve(projectDir);
  const server = await createServer({
    root: STUDIO_ROOT,
    configFile: path.join(STUDIO_ROOT, 'vite.config.ts'),
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    logLevel: 'silent',
  });
  await server.listen();
  const addr = server.httpServer.address();
  return { server, url: `http://127.0.0.1:${addr.port}` };
}

export async function exportNle(projectDir, options = {}) {
  const absProjectDir = path.resolve(projectDir);
  const storyboardPath = path.join(absProjectDir, 'storyboard.json');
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

  const format = options.format === 'webm' ? 'webm' : 'mov';
  const fps = Math.max(1, Number(options.fps) || Number(doc?.canvas?.fps) || 30);
  const width = timeline.width;
  const height = timeline.height;

  const outDir = options.outDir
    ? path.resolve(options.outDir)
    : path.join(absProjectDir, 'exports', 'nle');
  const scenesOutDir = path.join(outDir, 'scenes');
  const stemsOutDir = path.join(outDir, 'stems');
  fs.mkdirSync(scenesOutDir, { recursive: true });
  fs.mkdirSync(stemsOutDir, { recursive: true });

  // 1. Export separated 48kHz audio stems
  console.log('1/3 导出分离音频分轨 (BGM / SFX / Full Mix)...');
  const audioRes = mixProjectAudio(absProjectDir, { stems: true, outDir: stemsOutDir });

  // 2. Render per-scene transparent overlays
  console.log(`2/3 导出分镜透明叠加层 (${format.toUpperCase()} @ ${fps}fps)...`);
  const { server, url: baseUrl } = await startTempViteServer(absProjectDir);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    protocolTimeout: 180000,
    args: [
      '--disable-gpu-vsync',
      '--disable-dev-shm-usage',
      '--no-sandbox',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--disable-background-timer-throttling',
    ],
  });

  const ffmpeg = resolveFfmpegPath();
  const exportedClips = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.goto(`${baseUrl}/player.html?export=1&transparent=1`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.waitForFunction(() => typeof window.__seek === 'function', { timeout: 30000 });

    const cdp = await page.createCDPSession();
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 },
    });

    for (const scene of timeline.scenes) {
      const clipName = `${String(scene.index + 1).padStart(2, '0')}_${scene.id}.${format}`;
      const clipPath = path.join(scenesOutDir, clipName);
      const sceneFrames = Math.max(1, Math.ceil(scene.durationSec * fps));

      const codecArgs =
        format === 'webm'
          ? ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '22', '-b:v', '0', '-auto-alt-ref', '0']
          : ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'];

      const ff = spawn(
        ffmpeg,
        [
          '-y',
          '-loglevel',
          'error',
          '-f',
          'image2pipe',
          '-framerate',
          String(fps),
          '-c:v',
          'png',
          '-i',
          '-',
          ...codecArgs,
          clipPath,
        ],
        { stdio: ['pipe', 'ignore', 'pipe'] }
      );

      let ffErr = '';
      ff.stderr.on('data', (d) => (ffErr += d.toString()));

      for (let f = 0; f < sceneFrames; f++) {
        const globalT = Math.min(scene.endSec - 0.0001, scene.startSec + f / fps);
        await page.evaluate(
          ({ t, sceneId }) => window.__seek(t, { isExporting: true, transparent: true, isolateSceneId: sceneId }),
          { t: globalT, sceneId: scene.id }
        );
        const { data } = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
        });
        const buf = Buffer.from(data, 'base64');
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once('drain', r));
        }
      }

      ff.stdin.end();
      await new Promise((resolve, reject) => {
        ff.on('close', (code) =>
          code === 0 ? resolve() : reject(new Error(`Scene ${scene.id} encode failed (${code}): ${ffErr}`))
        );
      });

      console.log(`  ✓ ${clipName} (${sceneFrames} frames, ${scene.durationSec.toFixed(2)}s)`);
      exportedClips.push({
        index: scene.index,
        id: scene.id,
        title: scene.title,
        type: scene.type,
        file: `scenes/${clipName}`,
        absPath: clipPath,
        startSec: scene.startSec,
        endSec: scene.endSec,
        durationSec: scene.durationSec,
        startTimecode: formatTimecode(scene.startSec, fps),
        endTimecode: formatTimecode(scene.endSec, fps),
        frames: sceneFrames,
        transitionIn: scene.transitionIn,
      });
    }

    await page.close();
  } finally {
    await browser.close();
    await server.close();
  }

  // 3. Write NLE Manifest
  console.log('3/3 生成 NLE 时间码清单 nle-manifest.json...');
  const markersFile = path.join(absProjectDir, '.studio', 'markers.json');
  const markers = fs.existsSync(markersFile) ? JSON.parse(fs.readFileSync(markersFile, 'utf8')) : [];

  const manifest = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    project: {
      title: doc.title,
      slug: path.basename(absProjectDir),
      styleKitId: doc.styleKitId,
      width,
      height,
      fps,
      bpm: timeline.bpm,
      durationSec: timeline.durationSec,
      durationTimecode: formatTimecode(timeline.durationSec, fps),
    },
    format,
    stems: {
      fullMix: path.relative(outDir, audioRes.stems.fullMix),
      bgmStem: path.relative(outDir, audioRes.stems.bgmStem),
      sfxStem: path.relative(outDir, audioRes.stems.sfxStem),
      voStem: audioRes.stems.voStem ? path.relative(outDir, audioRes.stems.voStem) : null,
    },
    chapters: timeline.chapters.map((ch) => ({
      ...ch,
      startTimecode: formatTimecode(ch.startSec, fps),
      endTimecode: formatTimecode(ch.endSec, fps),
    })),
    clips: exportedClips,
    sfxCues: timeline.resolvedSfx.map((c) => ({
      ...c,
      timecode: formatTimecode(c.atSec, fps),
    })),
    markers,
  };

  const manifestPath = path.join(outDir, 'nle-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`✓ NLE 交付包导出完成: ${outDir}`);
  return { ok: true, outDir, manifestPath, clipCount: exportedClips.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const projectDir = args.find((a) => !a.startsWith('--'));
  const fmtIdx = args.indexOf('--format');
  const fpsIdx = args.indexOf('--fps');
  const outIdx = args.indexOf('--outDir');

  if (!projectDir) {
    console.error('Usage: node cli/export-nle.mjs <projectDir> [--format mov|webm] [--fps 30]');
    process.exit(1);
  }

  exportNle(projectDir, {
    format: fmtIdx !== -1 ? args[fmtIdx + 1] : 'mov',
    fps: fpsIdx !== -1 ? Number(args[fpsIdx + 1]) : undefined,
    outDir: outIdx !== -1 ? args[outIdx + 1] : undefined,
  }).catch((err) => {
    console.error('[export-nle error]', err.message);
    process.exit(1);
  });
}
