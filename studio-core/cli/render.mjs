/**
 * Deterministic 60fps Parallel Headless Chrome CDP Renderer + 48kHz Audio Muxer.
 *
 * Usage:
 *   node cli/render.mjs <projectDir> [--fps 60] [--out output.mp4] [--workers 4] [--server-url <url>]
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import { resolveFfmpegPath } from '../engine/bgm-analyzer.mjs';
import { mixProjectAudio } from './mix-audio.mjs';
import { STUDIO_ROOT } from './server-api.mjs';

const __filename = fileURLToPath(import.meta.url);

function resolveChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

const CHROME_PATH = resolveChromePath();

function emitProgress(data) {
  console.log(`PROGRESS ${JSON.stringify(data)}`);
}

function runCmd(bin, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command exited ${code}: ${err.trim()}`));
    });
  });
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

function launchRenderBrowser() {
  return puppeteer.launch({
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
}

export async function renderProject(projectDir, options = {}) {
  const absProjectDir = path.resolve(projectDir);
  const storyboardPath = path.join(absProjectDir, 'storyboard.json');
  if (!fs.existsSync(storyboardPath)) {
    throw new Error(`storyboard.json not found in ${absProjectDir}`);
  }

  // 1. Freeze deterministic snapshot
  const studioDir = path.join(absProjectDir, '.studio');
  fs.mkdirSync(studioDir, { recursive: true });
  const rawStoryboard = fs.readFileSync(storyboardPath, 'utf8');
  const snapshotPath = path.join(studioDir, 'render-snapshot.json');
  fs.writeFileSync(snapshotPath, rawStoryboard, 'utf8');
  const doc = JSON.parse(rawStoryboard);

  const fps = Math.max(1, Number(options.fps) || Number(doc?.canvas?.fps) || 60);
  const width = Math.max(100, Number(doc?.canvas?.width) || 1080);
  const height = Math.max(100, Number(doc?.canvas?.height) || 1920);
  const slug = path.basename(absProjectDir);
  const outPath = options.out
    ? path.resolve(options.out)
    : path.join(absProjectDir, 'out', `${slug}_${fps}fps.mp4`);

  const ffmpeg = resolveFfmpegPath();

  emitProgress({ phase: 'mixing-audio', percent: 3, doneFrames: 0, totalFrames: 0, renderFps: 0 });
  const audioResult = mixProjectAudio(absProjectDir, { storyboardPath: snapshotPath });

  let tempServer = null;
  let baseUrl = options.serverUrl;
  if (!baseUrl) {
    emitProgress({ phase: 'starting-engine', percent: 6 });
    const started = await startTempViteServer(absProjectDir);
    tempServer = started.server;
    baseUrl = started.url;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vstudio-render-'));
  const playerUrl = `${baseUrl}/player.html?export=1&snapshot=1`;

  try {
    // Probe compiled timeline meta from player using a dedicated browser (closed before spawning workers)
    const probeBrowser = await launchRenderBrowser();
    let meta;
    try {
      const probePage = await probeBrowser.newPage();
      await probePage.setViewport({ width, height, deviceScaleFactor: 1 });
      await probePage.goto(playerUrl, { waitUntil: 'networkidle0', timeout: 60000 });
      await probePage.waitForFunction(
        () => typeof window.__seek === 'function' && typeof window.__getTimelineMeta === 'function',
        { timeout: 30000 }
      );
      meta = await probePage.evaluate(() => window.__getTimelineMeta());
      await probePage.close();
    } finally {
      await probeBrowser.close();
    }

    const durationSec = Math.max(0.5, Number(meta?.durationSec) || audioResult.durationSec);
    const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
    const maxWorkers = Number(options.workers) || Math.min(4, Math.max(1, os.cpus().length - 2));
    const workers = Math.min(maxWorkers, totalFrames);

    const segPaths = new Array(workers);
    const startedAt = Date.now();
    let doneFrames = 0;

    console.log(
      `开始渲染: ${slug} (${width}×${height} @ ${fps}fps, ${durationSec.toFixed(2)}s, 共 ${totalFrames} 帧, ${workers} 路独立 Chrome 并行)`
    );
    emitProgress({ phase: 'rendering-frames', percent: 8, doneFrames: 0, totalFrames, renderFps: 0 });

    await Promise.all(
      Array.from({ length: workers }, async (_, wi) => {
        const fStart = Math.floor((totalFrames * wi) / workers);
        const fEnd = Math.floor((totalFrames * (wi + 1)) / workers);
        const segPath = path.join(tmpDir, `seg_${String(wi).padStart(2, '0')}.mp4`);
        segPaths[wi] = segPath;

        // 1 isolated Chrome instance per worker so Chrome New Headless never suspends background tabs
        const workerBrowser = await launchRenderBrowser();
        try {
          const page = await workerBrowser.newPage();
          page.on('pageerror', (e) => console.error(`[W${wi} PAGE ERROR]`, e.message));
          await page.setViewport({ width, height, deviceScaleFactor: 1 });
          await page.goto(playerUrl, { waitUntil: 'networkidle0', timeout: 60000 });
          await page.waitForFunction(() => typeof window.__seek === 'function', { timeout: 30000 });

          const cdp = await page.createCDPSession();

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
              '-c:v',
              'libx264',
              '-pix_fmt',
              'yuv420p',
              '-crf',
              '15',
              '-preset',
              'fast',
              segPath,
            ],
            { stdio: ['pipe', 'ignore', 'pipe'] }
          );

          let ffErr = '';
          ff.stderr.on('data', (d) => (ffErr += d.toString()));

          for (let f = fStart; f < fEnd; f++) {
            const t = f / fps;
            await page.evaluate((sec) => window.__seek(sec, { isExporting: true }), t);
            const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
            const pngBuf = Buffer.from(data, 'base64');
            if (!ff.stdin.write(pngBuf)) {
              await new Promise((r) => ff.stdin.once('drain', r));
            }
            doneFrames++;
            if (doneFrames % 30 === 0 || doneFrames === totalFrames) {
              const elapsedSec = Math.max(0.01, (Date.now() - startedAt) / 1000);
              const renderFps = Number((doneFrames / elapsedSec).toFixed(1));
              const percent = Math.min(92, Math.round(8 + (doneFrames / totalFrames) * 84));
              emitProgress({
                phase: 'rendering-frames',
                percent,
                doneFrames,
                totalFrames,
                renderFps,
              });
            }
          }

          ff.stdin.end();
          await new Promise((resolve, reject) => {
            ff.on('close', (code) =>
              code === 0 ? resolve() : reject(new Error(`Worker ${wi} ffmpeg failed (${code}): ${ffErr}`))
            );
          });
          await page.close();
        } finally {
          await workerBrowser.close();
        }
      })
    );

    // Concat segments
    emitProgress({ phase: 'muxing-mp4', percent: 94, doneFrames, totalFrames });
    const silentVideo = path.join(tmpDir, 'video_only.mp4');
    const listFile = path.join(tmpDir, 'list.txt');
    fs.writeFileSync(listFile, segPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'), 'utf8');

    await runCmd(ffmpeg, [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      listFile,
      '-c',
      'copy',
      silentVideo,
    ]);

    // Mux with 48kHz audio mix
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await runCmd(ffmpeg, [
      '-y',
      '-loglevel',
      'error',
      '-i',
      silentVideo,
      '-i',
      audioResult.outWav,
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-ar',
      '48000',
      '-shortest',
      '-movflags',
      '+faststart',
      outPath,
    ]);

    const totalSec = Number(((Date.now() - startedAt) / 1000).toFixed(1));
    emitProgress({
      phase: 'completed',
      percent: 100,
      doneFrames: totalFrames,
      totalFrames,
      outputPath: outPath,
      elapsedSec: totalSec,
    });
    console.log(`✓ 导出完成 (${totalSec}s): ${outPath}`);

    return {
      ok: true,
      outputPath: outPath,
      durationSec,
      fps,
      totalFrames,
      elapsedSec: totalSec,
      audioWav: audioResult.outWav,
    };
  } finally {
    if (tempServer) await tempServer.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const projectDir = args.find((a) => !a.startsWith('--'));
  const fpsIdx = args.indexOf('--fps');
  const outIdx = args.indexOf('--out');
  const srvIdx = args.indexOf('--server-url');
  const wrkIdx = args.indexOf('--workers');

  if (!projectDir) {
    console.error('Usage: node cli/render.mjs <projectDir> [--fps 60] [--out file.mp4] [--workers 4]');
    process.exit(1);
  }

  renderProject(projectDir, {
    fps: fpsIdx !== -1 ? Number(args[fpsIdx + 1]) : undefined,
    out: outIdx !== -1 ? args[outIdx + 1] : undefined,
    serverUrl: srvIdx !== -1 ? args[srvIdx + 1] : undefined,
    workers: wrkIdx !== -1 ? Number(args[wrkIdx + 1]) : undefined,
  })
    .then(() => process.exit(0))
    .catch((err) => {
      emitProgress({ state: 'error', error: err.message });
      console.error('[render error]', err.message);
      process.exit(1);
    });
}
