import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { compileTimeline } from '../engine/timeline-core.mjs';
import { analyzeBgm } from '../engine/bgm-analyzer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STUDIO_ROOT = path.resolve(__dirname, '..');
export const WORKSPACE_ROOT = path.resolve(STUDIO_ROOT, '..');
export const ASSETS_ROOT = process.env.MOTION_LIBRARY_DIR
  ? path.resolve(process.env.MOTION_LIBRARY_DIR)
  : fs.existsSync(path.join(WORKSPACE_ROOT, 'assets'))
    ? path.join(WORKSPACE_ROOT, 'assets')
    : path.join(WORKSPACE_ROOT, '素材库');
export const KIT_ROOT = path.join(WORKSPACE_ROOT, 'video-ui-kit');
export const BRAIN_ROOT =
  process.env.ANTIGRAVITY_BRAIN_ROOT ||
  path.join(os.homedir(), '.gemini', 'antigravity', 'brain');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.srt': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function readJsonSafe(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

export function loadLibraryData() {
  const styleKitsDoc = readJsonSafe(path.join(ASSETS_ROOT, 'style-kits.json'), { items: [] });
  const uiStylesDoc = readJsonSafe(path.join(ASSETS_ROOT, 'ui-styles.json'), { items: [] });
  const pacingDoc = readJsonSafe(path.join(ASSETS_ROOT, 'pacing.json'), { items: [] });
  const sfxDoc = readJsonSafe(path.join(ASSETS_ROOT, 'sfx.json'), { items: [] });
  const kitCatalog = readJsonSafe(path.join(KIT_ROOT, 'catalog.json'), null);

  const sfxItems = Array.isArray(sfxDoc?.items) ? sfxDoc.items : [];
  const sfxById = {};
  for (const item of sfxItems) {
    if (item && item.id) {
      sfxById[item.id] = {
        id: item.id,
        name: item.name,
        enName: item.enName,
        category: item.category,
        durationSec: item.durationSec,
        underVoiceoverDb: item.underVoiceoverDb,
        syncHint: item.syncHint,
        fileRel: item.fileRel,
      };
    }
  }

  return {
    styleKits: Array.isArray(styleKitsDoc?.items) ? styleKitsDoc.items : [],
    uiStyles: Array.isArray(uiStylesDoc?.items) ? uiStylesDoc.items : [],
    pacing: Array.isArray(pacingDoc?.items) ? pacingDoc.items : [],
    sfxById,
    sfxRoot: ASSETS_ROOT,
    videoUiKit: kitCatalog,
  };
}

export function getDefaultStoryboard(slug = 'demo-project') {
  return {
    version: '4.0.0',
    title: slug === 'demo-project' ? '苹果极简 · 演示工程' : slug,
    slug,
    styleKitId: 'kit-minimal-duo',
    pacingId: 'pace-3sec-hook-punch',
    canvas: { width: 1080, height: 1920, fps: 60 },
    audio: {
      bpm: 120,
      beatOffsetSec: 0,
      bgmStartSec: 0,
      bgmGainDb: -3,
      sfxGainDb: 0,
    },
    scenes: [
      {
        id: 'scene-01',
        title: '开场钩子',
        chapter: '钩子开场',
        type: 'hero-kinetic-title',
        themeRole: 'primary',
        l0Backdrop: 'silver-grid-canvas',
        timing: { mode: 'beats', count: 8 },
        transition: { type: 'cut', durationSec: 0 },
        props: {
          eyebrow: 'APPLE LIQUID GLASS · V4 ENGINE',
          lines: ['把一整套开源 UI', '直接编排成 60fps 爆款视频'],
          highlightWord: '60fps 爆款视频',
          subtitle: '零闪帧 · 节拍自动对齐 · 画布 AI 点选微调',
          footerTag: '9:16 竖屏母带',
        },
        localSfx: [
          { atLocalBeat: 0, role: 'whoosh', gainDb: -6, label: '开场切入' },
          { atLocalBeat: 2, role: 'pop', gainDb: -5, label: '标题落位' },
        ],
      },
      {
        id: 'scene-02',
        title: '核心数据爆发',
        chapter: '核心拆解',
        type: 'data-big-counter',
        themeRole: 'accent',
        l0Backdrop: 'aurora-mesh-canvas',
        timing: { mode: 'beats', count: 8 },
        transition: { type: 'flash-cut', durationSec: 0.24 },
        props: {
          eyebrow: 'KEY METRIC',
          label: '渲染确定性帧率',
          from: 0,
          to: 60,
          decimals: 0,
          suffix: ' FPS',
          delta: '100% 确定性帧时钟',
          caption: '逐帧时钟锁定 · 无丢帧无漂移',
        },
        localSfx: [
          { atLocalBeat: 0, role: 'impact', gainDb: -5, label: '重拍转场' },
          { atLocalBeat: 1.5, role: 'data', gainDb: -6, label: '数值增长' },
        ],
      },
    ],
  };
}

export function resolveActiveProjectDir(overrideDir) {
  const candidate = overrideDir || process.env.VSTUDIO_PROJECT_DIR;
  if (candidate) {
    return path.resolve(candidate);
  }
  const videosDir = path.join(WORKSPACE_ROOT, 'videos');
  if (fs.existsSync(videosDir)) {
    const entries = fs
      .readdirSync(videosDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(videosDir, d.name))
      .filter((p) => fs.existsSync(path.join(p, 'storyboard.json')));
    if (entries.length > 0) {
      return entries[0];
    }
  }
  return path.join(WORKSPACE_ROOT, 'videos', 'demo-hongren-zhedaicun');
}

export function listCustomScenes(projectDir) {
  const scenesDir = path.join(projectDir, 'scenes');
  if (!fs.existsSync(scenesDir)) return [];
  return fs
    .readdirSync(scenesDir)
    .filter((f) => /\.(tsx|ts|jsx|js)$/.test(f) && !f.startsWith('_'))
    .sort()
    .map((file) => ({
      file,
      key: `custom:./scenes/${file}`,
      relPath: `./scenes/${file}`,
      absPath: path.join(scenesDir, file),
      name: file.replace(/\.(tsx|ts|jsx|js)$/, ''),
    }));
}

export function listDirFiles(dirPath, extRe) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((f) => !f.startsWith('.') && (!extRe || extRe.test(f)))
    .sort();
}

export function resolveSafeFilePath(rawPath, projectDir) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  let candidate = rawPath.trim();
  if (!path.isAbsolute(candidate)) {
    const inProject = path.resolve(projectDir, candidate);
    if (fs.existsSync(inProject)) {
      candidate = inProject;
    } else {
      const inAssets = path.resolve(ASSETS_ROOT, candidate);
      candidate = fs.existsSync(inAssets) ? inAssets : inProject;
    }
  } else {
    candidate = path.resolve(candidate);
  }

  const allowedRoots = [WORKSPACE_ROOT, BRAIN_ROOT];
  const isAllowed = allowedRoots.some(
    (root) => candidate === root || candidate.startsWith(root + path.sep)
  );
  if (!isAllowed) return null;
  return candidate;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

function readRequestBody(req, limitBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function ensureStudioDirs(projectDir) {
  const studioDir = path.join(projectDir, '.studio');
  const markersDir = path.join(studioDir, 'markers');
  const checkpointsDir = path.join(studioDir, 'checkpoints');
  fs.mkdirSync(markersDir, { recursive: true });
  fs.mkdirSync(checkpointsDir, { recursive: true });
  return { studioDir, markersDir, checkpointsDir };
}

function readMarkers(projectDir) {
  const file = path.join(projectDir, '.studio', 'markers.json');
  const data = readJsonSafe(file, []);
  return Array.isArray(data) ? data : [];
}

function writeMarkers(projectDir, markers) {
  const { studioDir } = ensureStudioDirs(projectDir);
  fs.writeFileSync(path.join(studioDir, 'markers.json'), JSON.stringify(markers, null, 2), 'utf8');
}

function readCheckpointsIndex(projectDir) {
  const file = path.join(projectDir, '.studio', 'checkpoints', 'index.json');
  const data = readJsonSafe(file, []);
  return Array.isArray(data) ? data : [];
}

function writeCheckpointsIndex(projectDir, list) {
  const { checkpointsDir } = ensureStudioDirs(projectDir);
  fs.writeFileSync(path.join(checkpointsDir, 'index.json'), JSON.stringify(list, null, 2), 'utf8');
}

function serveFileWithRange(req, res, absPath) {
  if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
    res.statusCode = 404;
    res.end('File Not Found');
    return;
  }
  const stat = fs.statSync(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  const range = req.headers.range;

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-cache');

  if (range) {
    const m = range.match(/bytes=(\d+)-(\d*)/);
    if (m) {
      const start = parseInt(m[1], 10);
      const end = m[2] ? Math.min(stat.size - 1, parseInt(m[2], 10)) : stat.size - 1;
      if (start >= stat.size) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.end();
        return;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', end - start + 1);
      res.setHeader('Content-Type', mime);
      fs.createReadStream(absPath, { start, end }).pipe(res);
      return;
    }
  }

  res.statusCode = 200;
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Content-Type', mime);
  fs.createReadStream(absPath).pipe(res);
}

/**
 * Vite plugin bundle providing:
 * 1) Workspace bare-module resolver so video-ui-kit/ and videos/*\/scenes/*.tsx resolve react/lucide/etc. from studio-core/node_modules
 * 2) Virtual module `virtual:project-custom-scenes` exposing lazy importers for custom:./scenes/*.tsx
 * 3) Full Studio REST API middleware (/api/project, /api/storyboard, /api/markers, /api/checkpoints, /api/file, /api/library, /api/contact-sheet, /api/render, /api/analyze-audio)
 */
export function createStudioVitePlugins(options = {}) {
  const getProjectDir = () => resolveActiveProjectDir(options.projectDir);
  const VIRTUAL_CUSTOM_ID = 'virtual:project-custom-scenes';
  const RESOLVED_VIRTUAL_CUSTOM_ID = '\0' + VIRTUAL_CUSTOM_ID;

  let renderJob = {
    state: 'idle', // idle | running | done | error
    phase: '',
    percent: 0,
    doneFrames: 0,
    totalFrames: 0,
    renderFps: 0,
    outputPath: null,
    startedAt: null,
    finishedAt: null,
    error: null,
    logs: [],
  };

  let contactSheetRunning = false;

  const workspaceDepsPlugin = {
    name: 'studio-workspace-deps-resolver',
    async resolveId(source, importer, resolveOptions) {
      if (!importer) return null;
      if (
        source.startsWith('.') ||
        source.startsWith('/') ||
        source.startsWith('\0') ||
        source.startsWith('virtual:') ||
        source.startsWith('@core') ||
        source.startsWith('@kit') ||
        source.startsWith('@ui-repos') ||
        source.startsWith('@assets') ||
        source.startsWith('node:')
      ) {
        return null;
      }
      const cleanImporter = importer.split('?')[0];
      if (!cleanImporter.startsWith(STUDIO_ROOT)) {
        const resolved = await this.resolve(source, path.join(STUDIO_ROOT, 'src', 'studio-main.tsx'), {
          ...resolveOptions,
          skipSelf: true,
        });
        if (resolved) return resolved;
      }
      return null;
    },
  };

  const customScenesPlugin = {
    name: 'studio-project-custom-scenes',
    resolveId(id) {
      if (id === VIRTUAL_CUSTOM_ID) return RESOLVED_VIRTUAL_CUSTOM_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_CUSTOM_ID) return null;
      const projectDir = getProjectDir();
      const customScenes = listCustomScenes(projectDir);
      const entries = customScenes
        .map((s) => {
          const importPath = JSON.stringify(s.absPath);
          return `  ${JSON.stringify(s.key)}: () => import(${importPath}),\n  ${JSON.stringify(s.relPath)}: () => import(${importPath}),\n  ${JSON.stringify(s.name)}: () => import(${importPath})`;
        })
        .join(',\n');
      return `export const PROJECT_DIR = ${JSON.stringify(projectDir)};\nexport const CUSTOM_SCENE_LOADERS = {\n${entries}\n};\nexport const CUSTOM_SCENE_LIST = ${JSON.stringify(customScenes.map(({ key, name, relPath }) => ({ key, name, relPath })))};\n`;
    },
    configureServer(server) {
      const projectDir = getProjectDir();
      const scenesDir = path.join(projectDir, 'scenes');
      if (fs.existsSync(scenesDir)) {
        server.watcher.add(scenesDir);
      }
      const invalidateCustom = (changedPath) => {
        if (changedPath && changedPath.startsWith(scenesDir)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_CUSTOM_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      };
      server.watcher.on('add', invalidateCustom);
      server.watcher.on('unlink', invalidateCustom);
    },
  };

  const apiMiddlewarePlugin = {
    name: 'studio-rest-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '/';
        if (!rawUrl.startsWith('/api/')) {
          return next();
        }

        const parsed = new URL(rawUrl, 'http://127.0.0.1');
        const pathname = parsed.pathname;
        const method = (req.method || 'GET').toUpperCase();
        const projectDir = getProjectDir();
        const storyboardPath = path.join(projectDir, 'storyboard.json');

        // Resolve actual running server origin for child processes (render / contact-sheet)
        const addr = server.httpServer?.address();
        const port = typeof addr === 'object' && addr ? addr.port : 4173;
        const serverOrigin = `http://127.0.0.1:${port}`;

        try {
          // 1. GET /api/project
          if (method === 'GET' && pathname === '/api/project') {
            const hasStoryboard = fs.existsSync(storyboardPath);
            const doc = hasStoryboard ? readJsonSafe(storyboardPath, null) : null;
            const slug = path.basename(projectDir);
            const contactSheetAbs = path.join(projectDir, '.studio', 'contact-sheet.png');
            return sendJson(res, 200, {
              projectDir,
              slug,
              title: doc?.title || slug,
              hasStoryboard,
              customScenes: listCustomScenes(projectDir),
              audioFiles: listDirFiles(path.join(projectDir, 'audio'), /\.(mp3|wav|m4a|ogg)$/i),
              srtFiles: listDirFiles(projectDir, /\.srt$/i),
              hasContactSheet: fs.existsSync(contactSheetAbs),
              contactSheetUrl: fs.existsSync(contactSheetAbs)
                ? `/api/file?path=${encodeURIComponent(contactSheetAbs)}&t=${fs.statSync(contactSheetAbs).mtimeMs}`
                : null,
              workspaceRoot: WORKSPACE_ROOT,
              renderJob,
            });
          }

          // 2. GET / PUT /api/storyboard (supports ?snapshot=1 for frozen render snapshot)
          if (pathname === '/api/storyboard') {
            if (method === 'GET') {
              const slug = path.basename(projectDir);
              const useSnapshot = parsed.searchParams.get('snapshot') === '1';
              const snapPath = path.join(projectDir, '.studio', 'render-snapshot.json');
              const doc =
                (useSnapshot && fs.existsSync(snapPath) ? readJsonSafe(snapPath, null) : null) ||
                readJsonSafe(storyboardPath, null) ||
                getDefaultStoryboard(slug);
              return sendJson(res, 200, doc);
            }
            if (method === 'PUT' || method === 'POST') {
              const raw = await readRequestBody(req);
              const doc = JSON.parse(raw);
              if (!doc || typeof doc !== 'object' || !Array.isArray(doc.scenes)) {
                return sendJson(res, 400, { ok: false, error: 'Invalid storyboard payload: missing scenes[]' });
              }
              fs.mkdirSync(projectDir, { recursive: true });
              const tmp = `${storyboardPath}.tmp.${Date.now()}`;
              fs.writeFileSync(tmp, JSON.stringify(doc, null, 2), 'utf8');
              fs.renameSync(tmp, storyboardPath);
              return sendJson(res, 200, { ok: true, storyboard: doc });
            }
          }

          // 3. GET /api/library
          if (method === 'GET' && pathname === '/api/library') {
            return sendJson(res, 200, loadLibraryData());
          }

          // 4. GET /api/file?path=...
          if (method === 'GET' && pathname === '/api/file') {
            const reqPath = parsed.searchParams.get('path');
            const abs = resolveSafeFilePath(reqPath, projectDir);
            if (!abs) {
              res.statusCode = 403;
              res.end('Forbidden path');
              return;
            }
            return serveFileWithRange(req, res, abs);
          }

          // 5. Markers: GET / POST /api/markers & PATCH / DELETE /api/markers/:id
          if (pathname === '/api/markers') {
            if (method === 'GET') {
              return sendJson(res, 200, { markers: readMarkers(projectDir) });
            }
            if (method === 'POST') {
              const raw = await readRequestBody(req);
              const payload = JSON.parse(raw);
              const existing = readMarkers(projectDir);
              const nextNum = existing.reduce((m, item) => Math.max(m, Number(item.number) || 0), 0) + 1;
              const id = payload.id || `pin-${String(nextNum).padStart(2, '0')}-${Date.now().toString(36)}`;
              const { markersDir } = ensureStudioDirs(projectDir);

              let screenshotRel;
              let screenshotAbs;
              if (typeof payload.screenshotDataUrl === 'string' && payload.screenshotDataUrl.startsWith('data:image/')) {
                const base64 = payload.screenshotDataUrl.split(',')[1] || '';
                const buf = Buffer.from(base64, 'base64');
                screenshotAbs = path.join(markersDir, `${id}.png`);
                screenshotRel = `.studio/markers/${id}.png`;
                fs.writeFileSync(screenshotAbs, buf);
              }

              const marker = {
                id,
                number: nextNum,
                tool: payload.tool || 'point',
                sceneId: payload.sceneId || 'scene-01',
                sceneTitle: payload.sceneTitle || '',
                sceneType: payload.sceneType || '',
                globalT: Number(payload.globalT) || 0,
                localT: Number(payload.localT) || 0,
                componentHint: payload.componentHint || '',
                x: Number(payload.x) || 0.5,
                y: Number(payload.y) || 0.5,
                w: typeof payload.w === 'number' ? payload.w : undefined,
                h: typeof payload.h === 'number' ? payload.h : undefined,
                points: Array.isArray(payload.points) ? payload.points : undefined,
                note: String(payload.note || ''),
                status: payload.status === 'resolved' ? 'resolved' : 'open',
                screenshotRel,
                screenshotAbs,
                createdAt: new Date().toISOString(),
              };

              const updated = [...existing, marker];
              writeMarkers(projectDir, updated);
              return sendJson(res, 201, { ok: true, marker, markers: updated });
            }
          }

          const markerMatch = pathname.match(/^\/api\/markers\/([^/]+)$/);
          if (markerMatch) {
            const targetId = decodeURIComponent(markerMatch[1]);
            const existing = readMarkers(projectDir);
            const idx = existing.findIndex((m) => m.id === targetId);
            if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Marker not found' });

            if (method === 'PATCH') {
              const raw = await readRequestBody(req);
              const patch = JSON.parse(raw);
              const current = existing[idx];
              const nextMarker = {
                ...current,
                note: typeof patch.note === 'string' ? patch.note : current.note,
                status: patch.status === 'resolved' || patch.status === 'open' ? patch.status : current.status,
                componentHint:
                  typeof patch.componentHint === 'string' ? patch.componentHint : current.componentHint,
              };
              existing[idx] = nextMarker;
              writeMarkers(projectDir, existing);
              return sendJson(res, 200, { ok: true, marker: nextMarker, markers: existing });
            }

            if (method === 'DELETE') {
              const removed = existing[idx];
              if (removed.screenshotAbs && fs.existsSync(removed.screenshotAbs)) {
                try {
                  fs.unlinkSync(removed.screenshotAbs);
                } catch {
                  // ignore
                }
              }
              const updated = existing.filter((m) => m.id !== targetId);
              writeMarkers(projectDir, updated);
              return sendJson(res, 200, { ok: true, markers: updated });
            }
          }

          // 6. Checkpoints: GET/POST /api/checkpoints & POST /api/checkpoints/:id/restore
          if (pathname === '/api/checkpoints') {
            if (method === 'GET') {
              return sendJson(res, 200, { checkpoints: readCheckpointsIndex(projectDir) });
            }
            if (method === 'POST') {
              const raw = await readRequestBody(req);
              const payload = raw ? JSON.parse(raw) : {};
              const doc = readJsonSafe(storyboardPath, null) || getDefaultStoryboard(path.basename(projectDir));
              const lib = loadLibraryData();
              const compiled = compileTimeline(doc, {
                styleKits: lib.styleKits,
                uiStyles: lib.uiStyles,
                sfxById: lib.sfxById,
                sfxRoot: lib.sfxRoot,
              });
              const { checkpointsDir } = ensureStudioDirs(projectDir);
              const id = `cp-${Date.now().toString(36)}`;
              const fileRel = `.studio/checkpoints/${id}.json`;
              const snapshot = {
                id,
                label: String(payload.label || `快照 ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}`),
                createdAt: new Date().toISOString(),
                storyboard: doc,
              };
              fs.writeFileSync(path.join(checkpointsDir, `${id}.json`), JSON.stringify(snapshot, null, 2), 'utf8');

              const meta = {
                id,
                label: snapshot.label,
                createdAt: snapshot.createdAt,
                sceneCount: Array.isArray(doc.scenes) ? doc.scenes.length : 0,
                durationSec: compiled.durationSec,
                styleKitId: doc.styleKitId || '',
                fileRel,
              };
              const list = [meta, ...readCheckpointsIndex(projectDir)].slice(0, 50);
              writeCheckpointsIndex(projectDir, list);
              return sendJson(res, 201, { ok: true, checkpoint: meta, checkpoints: list });
            }
          }

          const cpRestoreMatch = pathname.match(/^\/api\/checkpoints\/([^/]+)\/restore$/);
          if (cpRestoreMatch && method === 'POST') {
            const cpId = decodeURIComponent(cpRestoreMatch[1]);
            const snapPath = path.join(projectDir, '.studio', 'checkpoints', `${cpId}.json`);
            const snapshot = readJsonSafe(snapPath, null);
            if (!snapshot || !snapshot.storyboard) {
              return sendJson(res, 404, { ok: false, error: 'Checkpoint snapshot not found' });
            }
            fs.mkdirSync(projectDir, { recursive: true });
            fs.writeFileSync(storyboardPath, JSON.stringify(snapshot.storyboard, null, 2), 'utf8');
            return sendJson(res, 200, { ok: true, storyboard: snapshot.storyboard, restoredId: cpId });
          }

          // 7. POST /api/contact-sheet
          if (method === 'POST' && pathname === '/api/contact-sheet') {
            if (contactSheetRunning) {
              return sendJson(res, 409, { ok: false, error: 'Contact sheet generation already in progress' });
            }
            contactSheetRunning = true;
            try {
              const scriptPath = path.join(STUDIO_ROOT, 'cli', 'contact-sheet.mjs');
              const result = await new Promise((resolve, reject) => {
                const child = spawn(
                  process.execPath,
                  [scriptPath, projectDir, '--server-url', serverOrigin, '--json'],
                  { stdio: ['ignore', 'pipe', 'pipe'] }
                );
                let out = '';
                let err = '';
                child.stdout.on('data', (d) => (out += d.toString()));
                child.stderr.on('data', (d) => (err += d.toString()));
                child.on('error', reject);
                child.on('close', (code) => {
                  if (code !== 0) {
                    reject(new Error(err.trim() || `contact-sheet exited with ${code}`));
                  } else {
                    const lines = out.trim().split('\n');
                    const lastJson = [...lines].reverse().find((l) => l.trim().startsWith('{'));
                    resolve(lastJson ? JSON.parse(lastJson) : { ok: true });
                  }
                });
              });
              const absOut = result.outputPath || path.join(projectDir, '.studio', 'contact-sheet.png');
              return sendJson(res, 200, {
                ok: true,
                outputPath: absOut,
                url: `/api/file?path=${encodeURIComponent(absOut)}&t=${Date.now()}`,
                shots: result.shots || [],
              });
            } finally {
              contactSheetRunning = false;
            }
          }

          // 8. POST /api/render & GET /api/render/status
          if (method === 'GET' && pathname === '/api/render/status') {
            return sendJson(res, 200, renderJob);
          }

          if (method === 'POST' && pathname === '/api/render') {
            if (renderJob.state === 'running') {
              return sendJson(res, 409, { ok: false, error: 'Render already running', status: renderJob });
            }
            const raw = await readRequestBody(req);
            const body = raw ? JSON.parse(raw) : {};
            const fps = Number(body.fps) || 60;
            const scriptPath = path.join(STUDIO_ROOT, 'cli', 'render.mjs');
            const args = [scriptPath, projectDir, '--fps', String(fps), '--server-url', serverOrigin];
            if (body.out) args.push('--out', String(body.out));

            renderJob = {
              state: 'running',
              phase: 'initializing',
              percent: 0,
              doneFrames: 0,
              totalFrames: 0,
              renderFps: 0,
              outputPath: null,
              startedAt: new Date().toISOString(),
              finishedAt: null,
              error: null,
              logs: [],
            };

            const child = spawn(process.execPath, args, {
              stdio: ['ignore', 'pipe', 'pipe'],
            });

            let buf = '';
            child.stdout.on('data', (chunk) => {
              buf += chunk.toString();
              const lines = buf.split('\n');
              buf = lines.pop() || '';
              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;
                if (trimmed.startsWith('PROGRESS ')) {
                  try {
                    const p = JSON.parse(trimmed.slice(9));
                    renderJob = { ...renderJob, ...p };
                  } catch {
                    // ignore malformed progress
                  }
                } else {
                  renderJob.logs = [...renderJob.logs.slice(-30), trimmed];
                }
              }
            });

            child.stderr.on('data', (chunk) => {
              const msg = chunk.toString().trim();
              if (msg) renderJob.logs = [...renderJob.logs.slice(-30), `[stderr] ${msg}`];
            });

            child.on('close', (code) => {
              renderJob.finishedAt = new Date().toISOString();
              if (code === 0) {
                renderJob.state = 'done';
                renderJob.phase = 'completed';
                renderJob.percent = 100;
              } else {
                renderJob.state = 'error';
                renderJob.error = renderJob.error || `Render exited with code ${code}`;
              }
            });

            return sendJson(res, 202, { ok: true, status: renderJob });
          }

          // 9. POST /api/analyze-audio
          if (method === 'POST' && pathname === '/api/analyze-audio') {
            const raw = await readRequestBody(req);
            const body = JSON.parse(raw);
            const abs = resolveSafeFilePath(body.audioPath, projectDir);
            if (!abs || !fs.existsSync(abs)) {
              return sendJson(res, 404, { ok: false, error: 'Audio file not found' });
            }
            const analysis = await analyzeBgm(abs, {
              hintBpm: body.hintBpm ? Number(body.hintBpm) : undefined,
              windowSec: body.windowSec ? Number(body.windowSec) : 0.25,
            });
            return sendJson(res, 200, { ok: true, analysis });
          }

          return sendJson(res, 404, { ok: false, error: `Unknown API route: ${method} ${pathname}` });
        } catch (err) {
          return sendJson(res, 500, {
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });
    },
  };

  return [workspaceDepsPlugin, customScenesPlugin, apiMiddlewarePlugin];
}
