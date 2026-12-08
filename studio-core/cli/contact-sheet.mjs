/**
 * Headless Chrome Contact Sheet Generator (拼图自检).
 * Captures labeled Start / Mid / End keyframes for every scene in storyboard.json
 * and composites an Apple Silver-White visual QA Contact Sheet PNG into
 * <projectDir>/.studio/contact-sheet.png.
 *
 * Usage:
 *   node cli/contact-sheet.mjs <projectDir> [--out <path>] [--server-url <url>] [--json]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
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
  const url = `http://127.0.0.1:${addr.port}`;
  return { server, url };
}

export async function generateContactSheet(projectDir, options = {}) {
  const absProjectDir = path.resolve(projectDir);
  const outPath = options.out
    ? path.resolve(options.out)
    : path.join(absProjectDir, '.studio', 'contact-sheet.png');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  let tempServer = null;
  let baseUrl = options.serverUrl;
  if (!baseUrl) {
    const started = await startTempViteServer(absProjectDir);
    tempServer = started.server;
    baseUrl = started.url;
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    protocolTimeout: 120000,
    args: [
      '--disable-gpu-vsync',
      '--disable-dev-shm-usage',
      '--no-sandbox',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--disable-background-timer-throttling',
    ],
  });

  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error('[contact-sheet pageerror]', e.message));

    const playerUrl = `${baseUrl}/player.html?export=1`;
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(playerUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction(() => typeof window.__seek === 'function' && typeof window.__getTimelineMeta === 'function', {
      timeout: 30000,
    });

    const meta = await page.evaluate(() => window.__getTimelineMeta());
    const width = meta?.width || 1080;
    const height = meta?.height || 1920;
    if (width !== 1080 || height !== 1920) {
      await page.setViewport({ width, height, deviceScaleFactor: 1 });
    }

    const shots = Array.isArray(meta?.contactSheetShots) ? meta.contactSheetShots : [];
    const cdp = await page.createCDPSession();
    const captured = [];

    for (const shot of shots) {
      await page.evaluate((t) => window.__seek(t, { isExporting: true }), shot.t);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      captured.push({
        ...shot,
        dataUrl: `data:image/png;base64,${data}`,
      });
    }

    // Composite a crisp Apple Silver-White Contact Sheet inside an offscreen browser page
    const compPage = await browser.newPage();
    const cols = 3; // start, mid, end per scene
    const rows = Math.max(1, Math.ceil(captured.length / cols));
    const aspect = height / width;
    const thumbW = aspect > 1 ? 340 : 480;
    const thumbH = Math.round(thumbW * aspect);
    const pad = 36;
    const gapX = 24;
    const gapY = 28;
    const headerH = 112;
    const footerLabelH = 54;
    const cardW = thumbW + 20;
    const cardH = thumbH + footerLabelH + 20;
    const sheetW = pad * 2 + cols * cardW + (cols - 1) * gapX;
    const sheetH = pad * 2 + headerH + rows * cardH + (rows - 1) * gapY;

    const pngBase64 = await compPage.evaluate(
      async ({ captured, meta, sheetW, sheetH, headerH, pad, gapX, gapY, cardW, cardH, thumbW, thumbH, cols }) => {
        const canvas = document.createElement('canvas');
        canvas.width = sheetW;
        canvas.height = sheetH;
        const ctx = canvas.getContext('2d');

        // Apple Silver-Gray canvas background
        ctx.fillStyle = '#F5F5F7';
        ctx.fillRect(0, 0, sheetW, sheetH);

        // Subtle dot grid
        ctx.fillStyle = 'rgba(0,0,0,0.055)';
        for (let x = 16; x < sheetW; x += 24) {
          for (let y = 16; y < sheetH; y += 24) {
            ctx.beginPath();
            ctx.arc(x, y, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Top Header Card
        const drawRoundRect = (x, y, w, h, r) => {
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, r);
        };

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.06)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#FFFFFF';
        drawRoundRect(pad, pad, sheetW - pad * 2, headerH - 18, 20);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        drawRoundRect(pad, pad, sheetW - pad * 2, headerH - 18, 20);
        ctx.stroke();

        ctx.fillStyle = '#1D1D1F';
        ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(`拼图自检 Contact Sheet · ${meta.title || 'Studio Project'}`, pad + 26, pad + 44);

        ctx.fillStyle = '#6E6E73';
        ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "SF Mono", "PingFang SC", sans-serif';
        const sub = `${meta.width}×${meta.height} · ${meta.fps}fps · ${meta.bpm} BPM · ${meta.scenes?.length || 0} 分镜 · 总时长 ${(meta.durationSec || 0).toFixed(2)}s · StyleKit: ${meta.styleKitId || '-'}`;
        ctx.fillText(sub, pad + 26, pad + 74);

        // Load all images in parallel
        const loaded = await Promise.all(
          captured.map(
            (item) =>
              new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve({ item, img });
                img.onerror = () => resolve({ item, img: null });
                img.src = item.dataUrl;
              })
          )
        );

        loaded.forEach(({ item, img }, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = pad + col * (cardW + gapX);
          const cy = pad + headerH + row * (cardH + gapY);

          // Card surface
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.055)';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetY = 6;
          ctx.fillStyle = '#FFFFFF';
          drawRoundRect(cx, cy, cardW, cardH, 18);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = 'rgba(0,0,0,0.08)';
          ctx.lineWidth = 1;
          drawRoundRect(cx, cy, cardW, cardH, 18);
          ctx.stroke();

          // Thumbnail clipped
          if (img) {
            ctx.save();
            drawRoundRect(cx + 10, cy + 10, thumbW, thumbH, 12);
            ctx.clip();
            ctx.drawImage(img, cx + 10, cy + 10, thumbW, thumbH);
            ctx.restore();
            ctx.strokeStyle = 'rgba(0,0,0,0.08)';
            drawRoundRect(cx + 10, cy + 10, thumbW, thumbH, 12);
            ctx.stroke();
          }

          // Slot pill
          const slotColors = { start: '#0071E3', mid: '#34C759', end: '#6E6E73' };
          const slotBg = slotColors[item.slot] || '#0071E3';
          const pillY = cy + thumbH + 22;
          ctx.fillStyle = slotBg;
          drawRoundRect(cx + 12, pillY, 64, 24, 12);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 12px -apple-system, "SF Mono", sans-serif';
          ctx.fillText(String(item.slot || '').toUpperCase(), cx + 22, pillY + 16);

          // Scene title + timecode
          ctx.fillStyle = '#1D1D1F';
          ctx.font = '600 15px -apple-system, "PingFang SC", sans-serif';
          const titleText = `#${String(item.sceneIndex + 1).padStart(2, '0')} ${item.sceneTitle || item.sceneId}`;
          ctx.fillText(titleText.slice(0, 22), cx + 84, pillY + 17);

          ctx.fillStyle = '#86868B';
          ctx.font = '500 13px "SF Mono", ui-monospace, monospace';
          ctx.fillText(`t=${Number(item.t).toFixed(2)}s (local ${Number(item.localT).toFixed(2)}s)`, cx + 12, pillY + 42);
        });

        return canvas.toDataURL('image/png').split(',')[1];
      },
      { captured, meta, sheetW, sheetH, headerH, pad, gapX, gapY, cardW, cardH, thumbW, thumbH, cols }
    );

    fs.writeFileSync(outPath, Buffer.from(pngBase64, 'base64'));
    await compPage.close();
    await page.close();

    return {
      ok: true,
      outputPath: outPath,
      shotCount: captured.length,
      shots: shots.map(({ sceneId, sceneTitle, slot, t, localT, label }) => ({
        sceneId,
        sceneTitle,
        slot,
        t,
        localT,
        label,
      })),
    };
  } finally {
    await browser.close();
    if (tempServer) {
      await tempServer.close();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const projectDir = args.find((a) => !a.startsWith('--'));
  const outIdx = args.indexOf('--out');
  const srvIdx = args.indexOf('--server-url');
  const asJson = args.includes('--json');

  if (!projectDir) {
    console.error('Usage: node cli/contact-sheet.mjs <projectDir> [--out <png>] [--server-url <url>]');
    process.exit(1);
  }

  generateContactSheet(projectDir, {
    out: outIdx !== -1 ? args[outIdx + 1] : undefined,
    serverUrl: srvIdx !== -1 ? args[srvIdx + 1] : undefined,
  })
    .then((res) => {
      if (asJson) {
        console.log(JSON.stringify(res));
      } else {
        console.log(`✓ Contact sheet generated (${res.shotCount} frames): ${res.outputPath}`);
      }
    })
    .catch((err) => {
      console.error('[contact-sheet error]', err.message);
      process.exit(1);
    });
}
