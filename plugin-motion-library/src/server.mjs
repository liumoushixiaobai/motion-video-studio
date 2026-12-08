#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

function resolveDefaultLibraryDir() {
  if (process.env.MOTION_LIBRARY_DIR) return path.resolve(process.env.MOTION_LIBRARY_DIR);
  const siblingAssets = path.resolve(PLUGIN_ROOT, '..', 'assets');
  if (fs.existsSync(siblingAssets)) return siblingAssets;
  const siblingCn = path.resolve(PLUGIN_ROOT, '..', '素材库');
  if (fs.existsSync(siblingCn)) return siblingCn;
  return siblingAssets;
}

function parseArgs(argv) {
  let libraryDir = resolveDefaultLibraryDir();
  for (const arg of argv) {
    if (arg.startsWith('--library-dir=')) {
      libraryDir = arg.slice('--library-dir='.length);
    }
  }
  return { libraryDir };
}

const { libraryDir } = parseArgs(process.argv.slice(2));
const WORKSPACE_DIR = path.resolve(libraryDir, '..');
const CATALOG_PATH = path.join(libraryDir, 'catalog.json');
const REFERENCES_PATH = path.join(libraryDir, 'references.json');
const PACING_PATH = path.join(libraryDir, 'pacing.json');
const SFX_PATH = path.join(libraryDir, 'sfx.json');
const SFX_DIR = path.join(libraryDir, 'sfx');
const LOCAL_LIB_PATH = path.join(libraryDir, 'local-library.json');
const LOCAL_LIB_DIR = path.join(libraryDir, 'local-library');
const UI_STYLES_PATH = path.join(libraryDir, 'ui-styles.json');
const STYLE_PREVIEWS_DIR = path.join(libraryDir, 'style-previews');
const STYLE_KITS_PATH = path.join(libraryDir, 'style-kits.json');
const UI_COMPONENTS_INDEX_PATH = path.join(libraryDir, 'ui-components-index.json');
const VIDEO_UI_KIT_CATALOG_PATH = path.join(WORKSPACE_DIR, 'video-ui-kit', 'catalog.json');
const VIDEOS_DIR = path.join(WORKSPACE_DIR, 'videos');
const STUDIO_CORE_DIR = path.join(WORKSPACE_DIR, 'studio-core');
const VSTUDIO_CLI_PATH = path.join(STUDIO_CORE_DIR, 'cli', 'vstudio.mjs');
const BGM_ANALYZER_PATH = path.join(STUDIO_CORE_DIR, 'engine', 'bgm-analyzer.mjs');
const APP_URI = 'ui://motion-library/app-v9.html';
const APP_HTML_PATH =
  process.env.MOTION_LIBRARY_HTML || path.join(PLUGIN_ROOT, 'dist', 'app.html');
const DUAL_VISIBILITY_META = { ui: { visibility: ['model', 'app'] } };

const jsonCache = new Map();
const smallFolderCache = new Map();
let uiComponentMapCache = { mtimeMs: -1, map: new Map(), summary: null };
let libraryStateCache = { sig: '', state: null };

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function readJsonCached(filePath, fallback) {
  try {
    const stat = fs.statSync(filePath);
    const cached = jsonCache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      return cached.data;
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    jsonCache.set(filePath, { mtimeMs: stat.mtimeMs, size: stat.size, data });
    return data;
  } catch {
    jsonCache.delete(filePath);
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
  jsonCache.delete(filePath);
  libraryStateCache = { sig: '', state: null };
}

function resolveInsideLibrary(relPath) {
  if (!relPath || typeof relPath !== 'string') return null;
  const resolved = path.resolve(libraryDir, relPath);
  const rootWithSep = libraryDir.endsWith(path.sep) ? libraryDir : libraryDir + path.sep;
  if (resolved !== libraryDir && !resolved.startsWith(rootWithSep)) {
    return null;
  }
  return resolved;
}

function slugifyId(text, prefix = 'custom') {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const ascii = cleaned.replace(/[^\x00-\x7F]/g, '').replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return ascii ? `${prefix}-${ascii.slice(0, 32)}-${suffix}` : `${prefix}-${Date.now().toString(36)}-${suffix}`;
}

function getAllowedFrameDomains() {
  const set = new Set([
    'https://21st.dev',
    'https://*.21st.dev',
    'https://vibe-motion.github.io',
    'https://jitter.video',
    'https://*.jitter.video',
    'https://easings.net',
    'https://threejs.org',
    'https://motion.dev',
    'https://*.motion.dev',
    'https://60fps.design',
    'https://www.remotion.dev',
    'https://remotion.dev',
    'https://*.remotion.dev',
    'https://motionface.cc',
    'https://*.motionface.cc',
    'https://uisfx.com',
    'https://www.soundcn.xyz',
    'https://soundcn.xyz',
    'https://maximilianfeix.github.io',
    'https://sfxr.me',
    'https://sound-effects.bbcrewind.co.uk',
    'https://www.vjshi.com',
  ]);
  const refs = readJson(REFERENCES_PATH, { items: [] });
  for (const r of refs.items || []) {
    try {
      const u = new URL(r.url);
      if (u.protocol === 'https:' || u.protocol === 'http:') {
        set.add(u.origin);
        const parts = u.hostname.split('.');
        if (parts.length >= 2) {
          const rootHost = parts.slice(-2).join('.');
          set.add(`${u.protocol}//*.${rootHost}`);
        }
      }
    } catch {}
  }
  return [...set];
}

function listFilesBounded(dir, baseDir = dir, maxFiles = 30, maxDepth = 2) {
  const out = [];
  if (!dir || !fs.existsSync(dir)) return out;
  const stack = [{ cur: dir, depth: 0 }];
  while (stack.length > 0 && out.length < maxFiles) {
    const { cur, depth } = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (out.length >= maxFiles) break;
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.DS_Store') continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        if (depth < maxDepth) stack.push({ cur: full, depth: depth + 1 });
      } else {
        let bytes = 0;
        try {
          bytes = fs.statSync(full).size;
        } catch {}
        out.push({
          rel: path.relative(baseDir, full).split(path.sep).join('/'),
          abs: full,
          bytes,
        });
      }
    }
  }
  return out;
}

function getUiComponentsIndex() {
  const fallback = { generatedAt: null, totalRepos: 0, totalComponents: 0, repoStats: {}, components: [], folderStats: {} };
  const data = readJsonCached(UI_COMPONENTS_INDEX_PATH, fallback);
  const stat = jsonCache.get(UI_COMPONENTS_INDEX_PATH);
  const mtimeMs = stat ? stat.mtimeMs : 0;
  if (uiComponentMapCache.mtimeMs !== mtimeMs) {
    const map = new Map();
    const categories = {};
    for (const c of data.components || []) {
      map.set(c.id, c);
      categories[c.category] = (categories[c.category] || 0) + 1;
    }
    // Build compact curated highlight list (2 per Tier 1/2 repo, capped at 36)
    const featuredComponents = [];
    const perRepoCount = {};
    for (const c of data.components || []) {
      if (c.tier > 2) continue;
      const cnt = perRepoCount[c.repo] || 0;
      if (cnt >= 2) continue;
      perRepoCount[c.repo] = cnt + 1;
      featuredComponents.push(c);
      if (featuredComponents.length >= 36) break;
    }
    uiComponentMapCache = {
      mtimeMs,
      map,
      summary: {
        generatedAt: data.generatedAt || null,
        totalRepos: Object.keys(data.repoStats || {}).length,
        totalComponents: (data.components || []).length,
        repoStats: data.repoStats || {},
        categories,
        featuredComponents,
      },
    };
  }
  return {
    data,
    map: uiComponentMapCache.map,
    summary: uiComponentMapCache.summary,
  };
}

function getVideoUiKitCatalog() {
  const raw = readJsonCached(VIDEO_UI_KIT_CATALOG_PATH, null);
  if (!raw) {
    return {
      available: false,
      version: '1.0.0',
      scenes: [],
      backdrops: [],
    };
  }
  const scenes = Array.isArray(raw) ? raw : Array.isArray(raw.scenes) ? raw.scenes : [];
  const backdrops = Array.isArray(raw.backdrops) ? raw.backdrops : [];
  return {
    available: true,
    version: raw.version || '1.0.0',
    generatedAt: raw.generatedAt || raw.updatedAt || null,
    scenes,
    backdrops,
  };
}

function computeStoryboardDurationSec(sb) {
  if (!sb || !Array.isArray(sb.scenes)) return 0;
  const bpm = Number(sb.audio?.bpm || sb.bpm || 120) || 120;
  const secPerBeat = 60 / bpm;
  let total = 0;
  for (const sc of sb.scenes) {
    const t = sc?.timing;
    if (t && t.mode === 'beats' && Number(t.count) > 0) {
      total += Number(t.count) * secPerBeat;
    } else if (t && t.mode === 'seconds' && Number(t.duration) > 0) {
      total += Number(t.duration);
    } else if (t && t.mode === 'srt') {
      if (Number(t.duration) > 0) total += Number(t.duration);
      else if (Number(t.endSec) > Number(t.startSec || 0)) total += Number(t.endSec) - Number(t.startSec || 0);
      else total += 3;
    } else if (Number(sc?.beats) > 0) {
      total += Number(sc.beats) * secPerBeat;
    } else if (Number(sc?.durationSec) > 0) {
      total += Number(sc.durationSec);
    } else {
      total += 4 * secPerBeat;
    }
  }
  return Number(total.toFixed(2));
}

function scanVideoProjects() {
  const projects = [];
  if (!fs.existsSync(VIDEOS_DIR)) return projects;
  let entries;
  try {
    entries = fs.readdirSync(VIDEOS_DIR, { withFileTypes: true });
  } catch {
    return projects;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const projectDir = path.join(VIDEOS_DIR, entry.name);
    const sbPath = path.join(projectDir, 'storyboard.json');
    if (!fs.existsSync(sbPath)) continue;
    const sb = readJsonCached(sbPath, null);
    if (!sb) continue;
    let updatedAt = null;
    try {
      updatedAt = fs.statSync(sbPath).mtime.toISOString();
    } catch {}
    projects.push({
      slug: entry.name,
      title: sb.title || entry.name,
      description: sb.description || '',
      projectDir,
      storyboardPath: sbPath,
      styleKitId: sb.styleKitId || null,
      pacingId: sb.pacingId || null,
      bpm: Number(sb.audio?.bpm || sb.bpm || 120),
      fps: Number(sb.canvas?.fps || sb.fps || 60),
      sceneCount: Array.isArray(sb.scenes) ? sb.scenes.length : 0,
      durationSec: computeStoryboardDurationSec(sb),
      hasBgm: Boolean(sb.audio?.bgmPath || sb.audio?.bgm),
      updatedAt,
    });
  }
  projects.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  return projects;
}

function sanitizeProjectSlug(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[\/\\:*?"<>|]/g, '-')
    .replace(/\.\.+/g, '')
    .replace(/\s+/g, '_')
    .replace(/^[-_.]+|[-_.]+$/g, '');
  return cleaned.slice(0, 80);
}

function computeStateSignature() {
  const watched = [
    CATALOG_PATH,
    REFERENCES_PATH,
    PACING_PATH,
    SFX_PATH,
    LOCAL_LIB_PATH,
    UI_STYLES_PATH,
    STYLE_PREVIEWS_DIR,
    STYLE_KITS_PATH,
    UI_COMPONENTS_INDEX_PATH,
    VIDEO_UI_KIT_CATALOG_PATH,
    VIDEOS_DIR,
  ];
  const parts = [];
  for (const p of watched) {
    try {
      const st = fs.statSync(p);
      parts.push(`${st.mtimeMs}:${st.size}`);
    } catch {
      parts.push('0');
    }
  }
  // Also reflect storyboard.json mtimes under videos/ (fast top-level scan)
  try {
    if (fs.existsSync(VIDEOS_DIR)) {
      for (const e of fs.readdirSync(VIDEOS_DIR, { withFileTypes: true })) {
        if (!e.isDirectory() || e.name.startsWith('.')) continue;
        const sb = path.join(VIDEOS_DIR, e.name, 'storyboard.json');
        try {
          const st = fs.statSync(sb);
          parts.push(`${e.name}=${st.mtimeMs}`);
        } catch {}
      }
    }
  } catch {}
  return parts.join('|');
}

function getLibraryState() {
  const sig = computeStateSignature();
  if (libraryStateCache.state && libraryStateCache.sig === sig) {
    return libraryStateCache.state;
  }
  const catalog = readJsonCached(CATALOG_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const references = readJsonCached(REFERENCES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const pacing = readJsonCached(PACING_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const sfxData = readJsonCached(SFX_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const localLib = readJsonCached(LOCAL_LIB_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const uiStylesData = readJsonCached(UI_STYLES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
  const styleKitsData = readJsonCached(STYLE_KITS_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), activeKitId: null, items: [] });
  const { data: uiIndex, summary: uiComponentIndexSummary } = getUiComponentsIndex();
  const videoUiKit = getVideoUiKitCatalog();
  const videoProjects = scanVideoProjects();

  const localSourceIds = new Set((localLib.items || []).map((x) => x.sourceId).filter(Boolean));
  const folderStatsMap = uiIndex.folderStats || {};
  const repoStatsMap = uiIndex.repoStats || {};

  const enrichedMotions = (catalog.items || []).map((item) => {
    const fileRel = item.presetFile || item.skillFile || null;
    const absPath = fileRel ? resolveInsideLibrary(fileRel) : null;
    const hasLocalFile = Boolean(absPath && fs.existsSync(absPath));
    return {
      ...item,
      hasLocalFile,
      absoluteFilePath: hasLocalFile ? absPath : null,
      downloadedLocally: localSourceIds.has(item.id),
    };
  });

  const enrichedPacings = (pacing.items || []).map((p) => ({
    ...p,
    downloadedLocally: localSourceIds.has(p.id),
  }));

  const enrichedSfx = (sfxData.items || []).map((s) => {
    const absAudio = s.fileRel ? resolveInsideLibrary(s.fileRel) : null;
    const hasLocalAudio = Boolean(absAudio && fs.existsSync(absAudio));
    return {
      ...s,
      hasLocalAudio,
      absoluteAudioPath: hasLocalAudio ? absAudio : null,
      downloadedLocally: localSourceIds.has(s.id),
    };
  });

  const enrichedLocal = (localLib.items || []).map((loc) => {
    if (loc.fileRel) {
      const absFile = resolveInsideLibrary(loc.fileRel);
      let exists = false;
      let bytes = 0;
      if (absFile) {
        try {
          bytes = fs.statSync(absFile).size;
          exists = true;
        } catch {}
      }
      const relName = path.basename(loc.fileRel);
      return {
        ...loc,
        existsOnDisk: exists,
        absoluteDir: absFile ? path.dirname(absFile) : null,
        files: exists ? [{ rel: relName, bytes }] : [],
        fileCount: exists ? 1 : 0,
        totalBytes: bytes,
        primaryFilePath: exists ? absFile : null,
      };
    }

    const absDir = resolveInsideLibrary(loc.folderRel);
    const existsOnDisk = Boolean(absDir && fs.existsSync(absDir));

    // O(1) lookup from prebuilt ui-components-index.json (eliminates 36,734-file sync walk!)
    const precomputed = loc.folderRel ? folderStatsMap[loc.folderRel] : null;
    const repoKey = loc.folderRel && loc.folderRel.startsWith('local-library/') ? loc.folderRel.slice('local-library/'.length) : null;
    const repoStat = repoKey ? repoStatsMap[repoKey] : null;

    if (precomputed) {
      const primaryFilePath = precomputed.primaryRel && absDir ? path.join(absDir, precomputed.primaryRel) : absDir;
      return {
        ...loc,
        existsOnDisk,
        absoluteDir: absDir,
        files: precomputed.files || [],
        fileCount: precomputed.fileCount || 0,
        totalBytes: precomputed.totalBytes || 0,
        componentCount: repoStat ? repoStat.componentCount : undefined,
        tier: repoStat ? repoStat.tier : undefined,
        primaryFilePath,
      };
    }

    if (repoStat) {
      return {
        ...loc,
        existsOnDisk,
        absoluteDir: absDir,
        files: [],
        fileCount: repoStat.fileCount || 0,
        totalBytes: repoStat.totalBytes || 0,
        componentCount: repoStat.componentCount || 0,
        tier: repoStat.tier,
        primaryFilePath: absDir,
      };
    }

    // Fallback for newly downloaded small folders not yet in index: bounded scan + mtime cache
    let folderSummary = { files: [], fileCount: 0, totalBytes: 0, primaryFilePath: absDir };
    if (existsOnDisk && absDir) {
      let dirMtime = 0;
      try {
        dirMtime = fs.statSync(absDir).mtimeMs;
      } catch {}
      const cached = smallFolderCache.get(absDir);
      if (cached && cached.mtimeMs === dirMtime) {
        folderSummary = cached.summary;
      } else {
        const files = listFilesBounded(absDir, absDir, 24, 2);
        const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);
        const scoreFile = (rel) => {
          if (/^(index|preview)\.html$/i.test(rel)) return 0;
          if (/^SKILL\.md$/i.test(rel)) return 1;
          if (/^README(\.zh-CN)?\.md$/i.test(rel)) return 2;
          if (/\.(tsx|ts|jsx|js|css|html|py)$/i.test(rel) && !rel.endsWith('meta.json')) return 3;
          if (/\.(md|json)$/i.test(rel) && !rel.endsWith('meta.json')) return 4;
          return 5;
        };
        const sortedFiles = [...files].sort((a, b) => scoreFile(a.rel) - scoreFile(b.rel) || a.rel.length - b.rel.length);
        const primary = sortedFiles[0] || null;
        folderSummary = {
          files: sortedFiles.slice(0, 10).map((f) => ({ rel: f.rel, bytes: f.bytes })),
          fileCount: files.length,
          totalBytes,
          primaryFilePath: primary ? primary.abs : absDir,
        };
        smallFolderCache.set(absDir, { mtimeMs: dirMtime, summary: folderSummary });
      }
    }

    return {
      ...loc,
      existsOnDisk,
      absoluteDir: absDir,
      ...folderSummary,
    };
  });

  const builtinCount = enrichedMotions.filter((m) => m.source !== 'vibe-motion').length;
  const vibeCount = enrichedMotions.filter((m) => m.source === 'vibe-motion').length;
  const uiStyleItems = (uiStylesData.items || []).map((u) => {
    const absImg = u.previewImageRel ? resolveInsideLibrary(u.previewImageRel) : null;
    const hasPreview = Boolean(absImg && fs.existsSync(absImg));
    return {
      ...u,
      previewImagePath: hasPreview ? absImg : null,
    };
  });
  const styleKitItems = styleKitsData.items || [];
  const uiStyleCount = uiStyleItems.length;
  const styleKitCount = styleKitItems.length;
  const refCount = (references.items || []).length;
  const pacingCount = enrichedPacings.length;
  const sfxCount = enrichedSfx.length;
  const localCount = enrichedLocal.length;
  const favoriteCount =
    enrichedMotions.filter((x) => x.favorite).length +
    uiStyleItems.filter((x) => x.favorite).length +
    enrichedPacings.filter((x) => x.favorite).length +
    enrichedSfx.filter((x) => x.favorite).length +
    (references.items || []).filter((x) => x.favorite).length +
    enrichedLocal.filter((x) => x.favorite).length;

  const stateObj = {
    libraryDir,
    workspaceDir: WORKSPACE_DIR,
    updatedAt: new Date().toISOString(),
    stats: {
      totalMotions: enrichedMotions.length,
      builtinCount,
      vibeCount,
      uiStyleCount,
      styleKitCount,
      pacingCount,
      sfxCount,
      refCount,
      localCount,
      favoriteCount,
      uiRepoCount: uiComponentIndexSummary.totalRepos,
      uiComponentCount: uiComponentIndexSummary.totalComponents,
      videoUiKitCount: videoUiKit.scenes.length,
      videoProjectCount: videoProjects.length,
    },
    motions: enrichedMotions,
    uiStyles: uiStyleItems,
    styleKits: styleKitItems,
    activeKitId: styleKitsData.activeKitId || null,
    pacings: enrichedPacings,
    sfxItems: enrichedSfx,
    references: references.items || [],
    localItems: enrichedLocal,
    uiComponentIndexSummary,
    videoUiKit,
    videoProjects,
  };
  libraryStateCache = { sig, state: stateObj };
  return stateObj;
}

function readMotionCode(item) {
  const rel = item.presetFile || item.skillFile;
  if (!rel) return { filePath: null, absolutePath: null, code: null, kind: 'none' };
  const abs = resolveInsideLibrary(rel);
  if (!abs || !fs.existsSync(abs)) {
    return { filePath: rel, absolutePath: abs, code: null, kind: 'missing' };
  }
  const code = fs.readFileSync(abs, 'utf8');
  return {
    filePath: rel,
    absolutePath: abs,
    code,
    kind: item.skillFile ? 'skill' : 'preset',
  };
}

function buildStandalonePreviewHtml(motion, presetCode) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>${motion.name} · 离线动效预览</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #090d16; color: #f8fafc; font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; gap: 14px; }
    .stage { width: 360px; height: 640px; border: 1px solid #1e293b; border-radius: 14px; overflow: hidden; background: #090d16; }
    .stage.w169 { width: 640px; height: 360px; }
    canvas { width: 100%; height: 100%; display: block; }
    .bar { display: flex; gap: 8px; align-items: center; font-size: 13px; }
    button { background: #6366f1; color: #fff; border: none; border-radius: 8px; padding: 6px 12px; cursor: pointer; font-weight: 600; }
    button.sec { background: #1e293b; }
  </style>
</head>
<body>
  <div class="stage" id="stage"><canvas id="c" width="1080" height="1920"></canvas></div>
  <div class="bar">
    <button id="playBtn">⏸ 暂停</button>
    <button class="sec" id="replayBtn">↺ 重播</button>
    <button class="sec" id="ratioBtn">切换 16:9</button>
    <span id="timeLabel">0.00s</span>
  </div>
  <script type="module">
${presetCode}
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    const stage = document.getElementById('stage');
    const timeLabel = document.getElementById('timeLabel');
    let playing = true, t = 0, last = performance.now(), dur = ${Number(motion.durationSec) || 2.8};
    function draw(sec) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      renderCanvas(ctx, canvas.width, canvas.height, sec, defaultParams);
      timeLabel.textContent = sec.toFixed(2) + 's';
    }
    window.__seek = (sec) => { playing = false; t = sec; draw(t); };
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playing) { t = (t + dt) % dur; draw(t); }
      requestAnimationFrame(loop);
    }
    document.getElementById('playBtn').onclick = (e) => { playing = !playing; e.target.textContent = playing ? '⏸ 暂停' : '▶ 播放'; };
    document.getElementById('replayBtn').onclick = () => { t = 0; playing = true; };
    document.getElementById('ratioBtn').onclick = (e) => {
      const is169 = stage.classList.toggle('w169');
      canvas.width = is169 ? 1920 : 1080;
      canvas.height = is169 ? 1080 : 1920;
      e.target.textContent = is169 ? '切换 9:16' : '切换 16:9';
      draw(t);
    };
    draw(0);
    requestAnimationFrame(loop);
  </script>
</body>
</html>
`;
}

function extractUrlFromText(raw) {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  const match = trimmed.match(/https?:\/\/[^\s"'`<>]+/i);
  if (match) return match[0];
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...opts,
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Antigravity-MotionLibrary/1.2',
        ...(opts.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function downloadGitHubSkillFolder(skillName, destDir) {
  const downloaded = [];
  const queue = [{ apiPath: skillName, relPrefix: '' }];
  const MAX_FILES = 14;

  while (queue.length > 0 && downloaded.length < MAX_FILES) {
    const { apiPath, relPrefix } = queue.shift();
    const res = await fetchWithTimeout(
      `https://api.github.com/repos/vibe-motion/skills/contents/${encodeURI(apiPath)}`,
      { headers: { Accept: 'application/vnd.github.v3+json' } },
      8000
    );
    if (!res.ok) continue;
    const entries = await res.json();
    if (!Array.isArray(entries)) continue;

    for (const entry of entries) {
      if (downloaded.length >= MAX_FILES) break;
      const rel = relPrefix ? path.join(relPrefix, entry.name) : entry.name;
      if (entry.type === 'dir' && entry.name !== 'node_modules' && entry.name !== '.git') {
        queue.push({ apiPath: `${apiPath}/${entry.name}`, relPrefix: rel });
      } else if (entry.type === 'file' && entry.download_url) {
        // Skip oversized media (> 600KB) to keep local library fast and lean
        if (entry.size > 600 * 1024 && /\.(gif|mp4|mov|webm|png|jpg)$/i.test(entry.name)) {
          continue;
        }
        const fRes = await fetchWithTimeout(entry.download_url, {}, 8000);
        if (!fRes.ok) continue;
        const buf = Buffer.from(await fRes.arrayBuffer());
        const outPath = path.join(destDir, rel);
        ensureDir(path.dirname(outPath));
        fs.writeFileSync(outPath, buf);
        downloaded.push(rel);
      }
    }
  }
  return downloaded;
}

async function performLocalDownload({ kind, id, url, title, note }) {
  ensureDir(LOCAL_LIB_DIR);
  const state = getLibraryState();
  const localLib = readJson(LOCAL_LIB_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });

  let folderName = '';
  let entry = null;

  if (kind === 'motion' || kind === 'vibe') {
    const motion = state.motions.find((m) => m.id === id);
    if (!motion) throw new Error(`未找到动效 ID: ${id}`);

    folderName = motion.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderRel = `local-library/${folderName}`;
    const destDir = path.join(LOCAL_LIB_DIR, folderName);
    ensureDir(destDir);

    const downloadedFiles = [];

    if (motion.source === 'vibe-motion') {
      // Copy local SKILL.md first
      if (motion.skillFile) {
        const srcSkill = resolveInsideLibrary(motion.skillFile);
        if (srcSkill && fs.existsSync(srcSkill)) {
          fs.copyFileSync(srcSkill, path.join(destDir, 'SKILL.md'));
          downloadedFiles.push('SKILL.md');
        }
        // Pull complete skill directory files from GitHub
        const skillDirName = motion.skillFile.split('/')[1];
        if (skillDirName) {
          try {
            const ghFiles = await downloadGitHubSkillFolder(skillDirName, destDir);
            for (const f of ghFiles) {
              if (!downloadedFiles.includes(f)) downloadedFiles.push(f);
            }
          } catch {}
        }
      }
      fs.writeFileSync(
        path.join(destDir, 'README.md'),
        `# ${motion.name}\n\n- ID: \`${motion.id}\`\n- 来源：Vibe Motion 开源技能\n- 仓库：${motion.repoUrl || '-'}\n- 安装命令：\`${motion.installCmd || 'npx skills add vibe-motion/skills'}\`\n- 说明：${motion.description}\n`,
        'utf8'
      );
      downloadedFiles.push('README.md');
    } else {
      const codeInfo = readMotionCode(motion);
      if (codeInfo.code) {
        fs.writeFileSync(path.join(destDir, 'preset.js'), codeInfo.code, 'utf8');
        downloadedFiles.push('preset.js');
        if (codeInfo.code.includes('renderCanvas')) {
          fs.writeFileSync(
            path.join(destDir, 'preview.html'),
            buildStandalonePreviewHtml(motion, codeInfo.code),
            'utf8'
          );
          downloadedFiles.push('preview.html');
        }
      }
      fs.writeFileSync(
        path.join(destDir, 'README.md'),
        `# ${motion.name}\n\n- ID: \`${motion.id}\`\n- 分类：${motion.category}\n- 技术栈：${(motion.stacks || []).join(' / ')}\n- 说明：${motion.description}\n- 建议：${motion.usageHint || '-'}\n`,
        'utf8'
      );
      downloadedFiles.push('README.md');
    }

    fs.writeFileSync(path.join(destDir, 'meta.json'), JSON.stringify(motion, null, 2) + '\n', 'utf8');

    entry = {
      id: `local-${folderName}`,
      sourceId: motion.id,
      kind: motion.source === 'vibe-motion' ? 'vibe-motion' : 'motion',
      name: motion.name,
      category: motion.category,
      previewType: motion.previewType || 'custom-spark',
      defaultParams: motion.defaultParams || {},
      durationSec: Number(motion.durationSec) || 3.0,
      stacks: motion.stacks || [],
      tags: motion.tags || [],
      description: motion.description,
      sourceUrl: motion.repoUrl || null,
      folderRel,
      favorite: Boolean(motion.favorite),
      downloadedAt: new Date().toISOString(),
      note: note || '',
      summary: `已下载 ${downloadedFiles.length} 个文件到本地库`,
    };
  } else if (kind === 'pacing') {
    const pacing = state.pacings.find((p) => p.id === id);
    if (!pacing) throw new Error(`未找到剪辑节奏 ID: ${id}`);

    folderName = pacing.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderRel = `local-library/${folderName}`;
    const destDir = path.join(LOCAL_LIB_DIR, folderName);
    ensureDir(destDir);

    fs.writeFileSync(path.join(destDir, 'timeline.json'), JSON.stringify(pacing, null, 2) + '\n', 'utf8');

    let acc = 0;
    const csvLines = ['StartSec,DurationSec,Label,EnergyPct,Note'];
    for (const s of pacing.segments || []) {
      const dur = Number(s.sec) || 1;
      csvLines.push(
        `${acc.toFixed(2)},${dur.toFixed(2)},"${String(s.label).replace(/"/g, '""')}",${Math.round((s.energy ?? 0.7) * 100)},"${String(s.note || '').replace(/"/g, '""')}"`
      );
      acc += dur;
    }
    fs.writeFileSync(path.join(destDir, 'markers.csv'), csvLines.join('\n') + '\n', 'utf8');

    const segMd = (pacing.segments || [])
      .map((s, idx) => `${idx + 1}. **${s.label}**（${s.sec}s · 能量 ${Math.round((s.energy ?? 0.7) * 100)}%）：${s.note || ''}`)
      .join('\n');
    fs.writeFileSync(
      path.join(destDir, 'pacing-guide.md'),
      `# ${pacing.name}\n\n- 分类：${pacing.category}\n- BPM：${pacing.bpm || 120}\n- 切镜频率：${pacing.cutInterval || '-'}\n- 适用时长：${pacing.idealDuration || '-'}\n- 核心思路：${pacing.description}\n- 音画/静音配合：${pacing.audioTip || '-'}\n- 推荐搭配动效：${(pacing.pairedMotionIds || []).join(', ') || '-'}\n\n## 分段时间轴\n\n${segMd}\n`,
      'utf8'
    );

    entry = {
      id: `local-${folderName}`,
      sourceId: pacing.id,
      kind: 'pacing',
      name: pacing.name,
      category: pacing.category,
      stacks: ['剪辑节奏', `${pacing.bpm || 120} BPM`],
      tags: pacing.tags || [],
      description: pacing.description,
      sourceUrl: pacing.refUrl || null,
      folderRel,
      favorite: Boolean(pacing.favorite),
      downloadedAt: new Date().toISOString(),
      note: note || '',
      summary: '已导出 timeline.json、markers.csv 与 pacing-guide.md',
    };
  } else if (kind === 'sfx') {
    const sfx = state.sfxItems.find((s) => s.id === id);
    if (!sfx) throw new Error(`未找到音效 ID: ${id}`);

    folderName = sfx.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderRel = `local-library/${folderName}`;
    const destDir = path.join(LOCAL_LIB_DIR, folderName);
    ensureDir(destDir);

    let copiedAudio = null;
    if (sfx.absoluteAudioPath && fs.existsSync(sfx.absoluteAudioPath)) {
      const base = path.basename(sfx.absoluteAudioPath);
      fs.copyFileSync(sfx.absoluteAudioPath, path.join(destDir, base));
      copiedAudio = base;
    }
    fs.writeFileSync(path.join(destDir, 'meta.json'), JSON.stringify(sfx, null, 2) + '\n', 'utf8');
    fs.writeFileSync(
      path.join(destDir, 'mix-guide.md'),
      `# ${sfx.name}\n\n- ID: \`${sfx.id}\`\n- 分类：${sfx.category}\n- 授权：${sfx.license || 'CC0'}\n- 时长：${sfx.durationSec || '-'}s\n- 人声下推荐电平：${sfx.underVoiceoverDb ?? -14} dB\n- 同步要点：${sfx.syncHint || '-'}\n- 音频文件：${copiedAudio || sfx.fileRel || '-'}\n- 说明：${sfx.description}\n`,
      'utf8'
    );

    entry = {
      id: `local-${folderName}`,
      sourceId: sfx.id,
      kind: 'sfx',
      name: sfx.name,
      category: sfx.category,
      stacks: ['音效 WAV', sfx.license || 'CC0'],
      tags: sfx.tags || [],
      description: sfx.description,
      sourceUrl: sfx.sourceUrl || null,
      folderRel,
      favorite: Boolean(sfx.favorite),
      downloadedAt: new Date().toISOString(),
      note: note || '',
      summary: copiedAudio ? `已导出 ${copiedAudio} 与混音指南` : '已导出音效元数据与混音指南',
    };
  } else {
    // kind === 'url' (21st.dev component / registry JSON / any web inspiration)
    const parsedUrl = extractUrlFromText(url || title || '');
    const cleanTitle = (title || '').trim() || (parsedUrl ? new URL(parsedUrl).hostname + new URL(parsedUrl).pathname.slice(0, 28) : '网页捕获动效');
    const localId = slugifyId(cleanTitle, 'web');
    folderName = localId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderRel = `local-library/${folderName}`;
    const destDir = path.join(LOCAL_LIB_DIR, folderName);
    ensureDir(destDir);

    let unpackedFiles = [];
    let fetchStatus = 'saved-reference';
    let detectedTitle = cleanTitle;

    if (parsedUrl) {
      try {
        const res = await fetchWithTimeout(parsedUrl, { headers: { Accept: 'application/json, text/html;q=0.9, */*;q=0.8' } }, 9000);
        if (res.ok) {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          const bodyText = await res.text();
          if (ct.includes('application/json') || bodyText.trim().startsWith('{')) {
            try {
              const json = JSON.parse(bodyText);
              fs.writeFileSync(path.join(destDir, 'registry.json'), JSON.stringify(json, null, 2) + '\n', 'utf8');
              unpackedFiles.push('registry.json');
              if (json.name && (!title || title === parsedUrl)) detectedTitle = json.name;
              if (Array.isArray(json.files)) {
                for (const f of json.files) {
                  if (f.path && typeof f.content === 'string') {
                    const safeRel = path.join('files', path.basename(f.path));
                    const outFile = path.join(destDir, safeRel);
                    ensureDir(path.dirname(outFile));
                    fs.writeFileSync(outFile, f.content, 'utf8');
                    unpackedFiles.push(safeRel);
                  }
                }
                fetchStatus = 'unpacked-registry';
              }
            } catch {
              fs.writeFileSync(path.join(destDir, 'source.txt'), bodyText.slice(0, 150000), 'utf8');
              unpackedFiles.push('source.txt');
            }
          } else {
            const titleMatch = bodyText.match(/<title[^>]*>([^<]+)<\/title>/i);
            if (titleMatch && (!title || title === parsedUrl)) {
              detectedTitle = titleMatch[1].trim().slice(0, 60);
            }
            fs.writeFileSync(path.join(destDir, 'page-snapshot.html'), bodyText.slice(0, 200000), 'utf8');
            unpackedFiles.push('page-snapshot.html');
            fetchStatus = 'saved-html';
          }
        } else {
          fetchStatus = `http-${res.status}`;
        }
      } catch {
        fetchStatus = 'offline-stub';
      }
    }

    const promptMd = `# ${detectedTitle}\n\n- 来源链接：${parsedUrl || '(手动输入)'}\n- 原始捕获内容：${url || title || ''}\n- 抓取状态：${fetchStatus}\n- 已落盘文件：${unpackedFiles.join(', ') || 'ai-prompt.md'}\n- 备注：${note || '来自右侧内嵌网页捕获'}\n\n## 给 AI 的本地化指令\n\n请基于本目录已保存的参考链接/源码，为我改写成适配 9:16 竖屏与 16:9 横屏的确定性动效预设（兼容 HTML/Canvas + Puppeteer 与 Remotion），并调用 \`add_motion_item\` 注册到动效库。\n`;
    fs.writeFileSync(path.join(destDir, 'ai-prompt.md'), promptMd, 'utf8');
    fs.writeFileSync(
      path.join(destDir, 'meta.json'),
      JSON.stringify({ id: localId, title: detectedTitle, url: parsedUrl, rawInput: url, fetchStatus, unpackedFiles, note }, null, 2) + '\n',
      'utf8'
    );

    entry = {
      id: localId,
      sourceId: parsedUrl || localId,
      kind: 'web-capture',
      name: detectedTitle,
      category: parsedUrl?.includes('21st.dev') ? '21st.dev 组件' : '网页捕获',
      stacks: parsedUrl?.includes('21st.dev') ? ['21st.dev', 'React/Motion'] : ['Web 参考'],
      tags: parsedUrl?.includes('21st.dev') ? ['21st.dev', '本地下载'] : ['参考捕获', '本地下载'],
      description: note?.trim() || (unpackedFiles.length ? `已抓取落盘：${unpackedFiles.join(', ')}` : `已保存来源链接：${parsedUrl || title}`),
      sourceUrl: parsedUrl,
      folderRel,
      favorite: false,
      downloadedAt: new Date().toISOString(),
      note: note || '',
      summary: fetchStatus === 'unpacked-registry' ? `已自动解包 ${unpackedFiles.length} 个组件源码文件` : `已保存至本地库 (${fetchStatus})`,
    };
  }

  const idx = localLib.items.findIndex((x) => x.id === entry.id || (entry.sourceId && x.sourceId === entry.sourceId));
  if (idx >= 0) {
    localLib.items[idx] = { ...localLib.items[idx], ...entry, favorite: localLib.items[idx].favorite || entry.favorite };
  } else {
    localLib.items.unshift(entry);
  }
  localLib.updatedAt = new Date().toISOString();
  writeJsonAtomic(LOCAL_LIB_PATH, localLib);

  return { entry, state: getLibraryState() };
}

const SegmentSchema = z.object({
  label: z.string(),
  sec: z.number().positive(),
  energy: z.number().min(0).max(1).default(0.7),
  color: z.string().default('#6366F1'),
  note: z.string().default(''),
});

const server = new McpServer({
  name: 'motion-library',
  version: '1.2.0',
});

// 1. Register MCP App HTML Resource with dynamic frameDomains CSP for internal side-pane browsing
registerAppResource(
  server,
  'Motion Library UI',
  APP_URI,
  {
    title: '动效与剪辑灵感库交互界面',
    description: '实时动画预览、侧边内嵌浏览 21st.dev 等参考站、一键复制 AI 指令、真实本地下载与收藏管理',
    _meta: {
      ui: {
        prefersBorder: false,
        csp: {
          frameDomains: getAllowedFrameDomains(),
        },
      },
    },
  },
  async (uri) => {
    let html = '<!doctype html><html><body><p>Motion Library UI bundle missing. Run npm run build:ui.</p></body></html>';
    try {
      if (fs.existsSync(APP_HTML_PATH)) {
        html = fs.readFileSync(APP_HTML_PATH, 'utf8');
      }
    } catch (err) {
      html = `<!doctype html><html><body><pre>Failed to load UI: ${String(err)}</pre></body></html>`;
    }
    return {
      contents: [
        {
          uri: uri.href,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: {
            ui: {
              prefersBorder: false,
              csp: {
                frameDomains: getAllowedFrameDomains(),
              },
            },
          },
        },
      ],
    };
  }
);

// 2. Primary Side-Pane & Global Entrypoint Tool
registerAppTool(
  server,
  'open_motion_library',
  {
    title: '素材库',
    description:
      '打开右侧交互式视频创作素材库面板（原动效库），包含高频双轨动效、Vibe Motion 开源技能、剪辑节奏时间轴、可试听 CC0 音效与免费音效站、动效参考站侧边内嵌浏览与本地库管理。',
    inputSchema: {
      tab: z
        .enum(['workbench', 'library', 'ui-styles', 'vibe-motion', 'pacing', 'sfx', 'references', 'local', 'favorites'])
        .optional()
        .describe('初始打开的标签页（默认 workbench 整片工作台）'),
      category: z.string().optional().describe('初始筛选的分类'),
      search: z.string().optional().describe('初始搜索关键词'),
      openUrl: z.string().optional().describe('可选：直接在右侧内嵌网页打开指定 URL（如 https://21st.dev 或 https://tweakcn.com 或 https://uisfx.com）'),
    },
    _meta: {
      ui: {
        resourceUri: APP_URI,
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: '素材库' },
          { type: 'global', title: '素材库' },
        ],
      },
    },
  },
  async (args = {}) => {
    const state = getLibraryState();
    const initialTab = args?.tab || 'workbench';
    const initialCategory = args?.category || '全部';
    const initialSearch = args?.search || '';
    const initialOpenUrl = args?.openUrl || '';

    return {
      content: [
        {
          type: 'text',
          text: `已打开共享素材库 v4.0（${state.libraryDir}）：视频积木 ${state.stats.videoUiKitCount} 个、开源 UI 组件索引 ${state.stats.uiComponentCount} 个（${state.stats.uiRepoCount} 仓库）、高频动效 ${state.stats.builtinCount} 套、UI 风格 ${state.stats.uiStyleCount} 套、项目风格锁 ${state.stats.styleKitCount} 套、剪辑节奏 ${state.stats.pacingCount} 套、本地 CC0 音效 ${state.stats.sfxCount} 个、视频工程 ${state.stats.videoProjectCount} 个。${initialOpenUrl ? ` 已在右侧内嵌打开：${initialOpenUrl}` : ''}`,
        },
      ],
      structuredContent: {
        deferredLoad: true,
        initialTab,
        initialCategory,
        initialSearch,
        initialOpenUrl,
        libraryDir: state.libraryDir,
        workspaceDir: state.workspaceDir,
        updatedAt: state.updatedAt,
        stats: state.stats,
      },
    };
  }
);

// 3. Model + App Tool: Get full details & source code for selected motions, UI components, video-ui-kit scenes, pacings, sfx, AND local library items
server.registerTool(
  'get_motion_details',
  {
    title: '获取素材库详情（动效源码 / 开源UI组件源码 / 剪辑节奏 / 音效路径 / 本地库）',
    description:
      '按 ID 列表读取完整动效源码（presets/*.js）、开源 UI 组件单文件源码（uic-*）、video-ui-kit 场景积木元数据、Vibe Motion SKILL.md、剪辑节奏时间轴（pacing.json）、本地 CC0 音效路径与混音参数（sfx.json）以及本地库（local-library/）文件内容。',
    inputSchema: {
      ids: z.array(z.string()).min(1).describe('动效 ID、开源 UI 组件 ID（uic-*）、video-ui-kit 场景 type、UI 风格 ID（ui-*）、Style Kit ID（kit-*）、剪辑节奏 ID（pace-*）、音效 ID（sfx-*）或本地库 ID 列表'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ ids }) => {
    const state = getLibraryState();
    const { map: uiCompMap, data: uiIndexData } = getUiComponentsIndex();
    const motionMap = new Map(state.motions.map((m) => [m.id, m]));
    const uiStyleMap = new Map((state.uiStyles || []).map((u) => [u.id, u]));
    const kitMap = new Map((state.styleKits || []).map((k) => [k.id, k]));
    const pacingMap = new Map(state.pacings.map((p) => [p.id, p]));
    const sfxMap = new Map(state.sfxItems.map((s) => [s.id, s]));
    const localMap = new Map(state.localItems.map((l) => [l.id, l]));
    const videoKitMap = new Map((state.videoUiKit?.scenes || []).map((v) => [v.type || v.id, v]));

    const foundMotions = [];
    const foundUiStyles = [];
    const foundKits = [];
    const foundPacings = [];
    const foundSfx = [];
    const foundLocal = [];
    const foundUiComponents = [];
    const foundVideoKitScenes = [];
    const missing = [];

    for (const id of ids) {
      if (uiCompMap.has(id)) {
        const comp = uiCompMap.get(id);
        const absPath = resolveInsideLibrary(comp.relPath);
        let code = null;
        let bytes = 0;
        if (absPath && fs.existsSync(absPath)) {
          try {
            bytes = fs.statSync(absPath).size;
            code = fs.readFileSync(absPath, 'utf8').slice(0, 16000);
          } catch {}
        }
        foundUiComponents.push({
          ...comp,
          absolutePath: absPath,
          bytes,
          code,
        });
        continue;
      }
      if (videoKitMap.has(id)) {
        foundVideoKitScenes.push(videoKitMap.get(id));
        continue;
      }
      if (uiStyleMap.has(id)) {
        foundUiStyles.push(uiStyleMap.get(id));
        continue;
      }
      if (kitMap.has(id)) {
        foundKits.push(kitMap.get(id));
        continue;
      }
      if (pacingMap.has(id)) {
        foundPacings.push(pacingMap.get(id));
        continue;
      }
      if (sfxMap.has(id)) {
        foundSfx.push(sfxMap.get(id));
        continue;
      }
      if (motionMap.has(id)) {
        const item = motionMap.get(id);
        const codeInfo = readMotionCode(item);
        foundMotions.push({
          ...item,
          codeKind: codeInfo.kind,
          filePath: codeInfo.filePath,
          absolutePath: codeInfo.absolutePath,
          code: codeInfo.code,
        });
        continue;
      }
      if (localMap.has(id)) {
        const loc = localMap.get(id);
        const filesContent = [];
        const repoKey =
          loc.folderRel && loc.folderRel.startsWith('local-library/')
            ? loc.folderRel.slice('local-library/'.length)
            : null;
        if (loc.fileRel) {
          const absFile = resolveInsideLibrary(loc.fileRel);
          if (absFile && fs.existsSync(absFile)) {
            filesContent.push({
              rel: loc.fileRel,
              content: fs.readFileSync(absFile, 'utf8').slice(0, 12000),
            });
          }
        } else if (repoKey && uiIndexData.repoStats && uiIndexData.repoStats[repoKey]) {
          // Indexed large UI repo: return curated component list instead of blindly walking thousands of files
          const repoComps = (uiIndexData.components || []).filter((c) => c.repo === repoKey);
          const previewList = repoComps
            .slice(0, 30)
            .map((c) => `- \`${c.id}\` **${c.name}** [${c.category}] → \`${c.relPath}\``)
            .join('\n');
          filesContent.push({
            rel: `INDEX (${repoComps.length} components indexed)`,
            content:
              `该仓库已完成组件级索引（共 ${repoComps.length} 个精选组件）。请调用 \`search_ui_components({ repo: "${repoKey}", query: "..." })\` 精准检索，或直接传具体 \`uic-*\` ID 给 \`get_motion_details\` 读取完整源码：\n\n${previewList}`,
          });
        } else {
          const absDir = loc.absoluteDir;
          if (absDir && fs.existsSync(absDir)) {
            for (const f of listFilesBounded(absDir, absDir, 16, 2)) {
              if (/\.(js|ts|tsx|jsx|css|md|json|csv|html)$/i.test(f.rel) && f.bytes < 60000) {
                filesContent.push({
                  rel: f.rel,
                  content: fs.readFileSync(f.abs, 'utf8').slice(0, 8000),
                });
              }
            }
          }
        }
        foundLocal.push({ ...loc, filesContent });
        continue;
      }
      missing.push(id);
    }

    const parts = [];

    for (const c of foundUiComponents) {
      const ext = path.extname(c.relPath || '').replace(/^\./, '').toLowerCase() || 'tsx';
      const lang = ext === 'css' ? 'css' : ext === 'html' ? 'html' : ext === 'md' || ext === 'mdx' ? 'markdown' : 'tsx';
      parts.push(
        [
          `## [开源 UI 组件] ${c.name} (\`${c.id}\`)`,
          `- 所属仓库：\`${c.repo}\` (Tier ${c.tier}) | 分类：\`${c.category}\` | 标签：${(c.tags || []).join(', ')}`,
          `- 绝对路径：\`${c.absolutePath || c.relPath}\` (${c.bytes} bytes)`,
          c.code ? `\n\`\`\`${lang}\n${c.code}\n\`\`\`` : '- （文件读取失败或不存在）',
        ].join('\n')
      );
    }

    for (const v of foundVideoKitScenes) {
      parts.push(
        [
          `## [Video UI Kit 确定性积木] ${v.name || v.type} (\`${v.type || v.id}\`)`,
          `- 分类：\`${v.category || '-'}\` | 参考库：${v.sourceLib || '-'}`,
          `- 说明：${v.description || ''}`,
          `### defaultProps\n\`\`\`json\n${JSON.stringify(v.defaultProps || {}, null, 2)}\n\`\`\``,
        ].join('\n')
      );
    }

    for (const k of foundKits) {
      const roleLines = (k.roles || []).map((r) => {
        const st = uiStyleMap.get(r.uiStyleId);
        return `- **${r.label}**（占比 ${r.ratio || '-'}）：\`${r.uiStyleId}\` ${st ? st.name : ''} — ${r.note || ''}`;
      });
      const sfxLines = Object.entries(k.sfxPalette || {}).map(([slot, sid]) => {
        const s = sfxMap.get(sid);
        return `- 槽位 \`${slot}\`：\`${sid}\` ${s ? `${s.name} (\`${s.absoluteAudioPath || s.fileRel}\`, ${s.underVoiceoverDb ?? -14}dB)` : ''}`;
      });
      parts.push(
        [
          `## [项目风格锁 Style Kit] ${k.name} (\`${k.id}\`)`,
          `- 模式：${k.mode === 'single' ? '单风格锁定（全片统一）' : '多风格色板（限定 2~3 角色风格）'}`,
          `- 说明：${k.description}`,
          k.defaultPacingId ? `- 默认剪辑节奏：\`${k.defaultPacingId}\`` : '',
          `### 锁定 UI 风格角色\n${roleLines.join('\n')}`,
          `### 默认配套音色槽位\n${sfxLines.join('\n')}`,
        ]
          .filter(Boolean)
          .join('\n')
      );
    }

    for (const u of foundUiStyles) {
      const ds = u.designSpec || null;
      parts.push(
        [
          `## [UI风格皮肤] ${u.name} (\`${u.id}\`)`,
          u.previewImagePath
            ? `- 🖼️ **参考原图（务必先用 read_file 查看原画/原页面再复刻）**：\`${u.previewImagePath}\`${u.previewImageLabel ? `（${u.previewImageLabel}${u.previewImageSource ? ` · ${u.previewImageSource}` : ''}）` : ''}`
            : '',
          `- 分类：${u.category}${u.subGroup ? ` / ${u.subGroup}` : ''}${u.origin ? ` | 出处：${u.origin}` : ''}`,
          `- 结构原型：\`${u.uiArchetype || 'apple-bento-glass'}\` | 细微母题：\`${ds?.microMotif || '-'}\` | 材质变体：\`${u.cardVariant}\` | 音色气质：\`${u.sfxMood || '-'}\``,
          u.brushwork ? `- 🖌️ 笔触与肌理：${u.brushwork}` : '',
          u.atmosphere ? `- 🌫️ 整体氛围感：${u.atmosphere}` : '',
          `- 说明：${u.description}`,
          u.usageHint ? `- 排版与使用规范：${u.usageHint}` : '',
          ds
            ? [
                `### 真实 UI 结构与细微工艺规范（必须复刻结构，绝非仅换色）`,
                `- 容器造型：${ds.containerShape}`,
                `- 排版语法：${ds.layoutGrammar}`,
                `- 标志装饰：${(ds.ornaments || []).join(' · ')}`,
                `- 细微工艺：${(ds.microDetails || []).map((d) => `\n  - ${d}`).join('')}`,
                `- 字体规则：${ds.typographyRule}`,
                `- 动效气质：${ds.motionSignature}`,
                `- 代表组件：${(ds.componentExamples || []).join(' / ')}`,
              ].join('\n')
            : '',
          u.referenceLibraries?.length ? `- 参考开源组件库：${u.referenceLibraries.join(' / ')}` : '',
          `### Design Tokens\n\`\`\`json\n${JSON.stringify(u.tokens || {}, null, 2)}\n\`\`\``,
        ]
          .filter(Boolean)
          .join('\n')
      );
    }

    for (const p of foundPacings) {
      const segLines = (p.segments || [])
        .map((s, idx) => `| ${idx + 1} | ${s.label} | ${s.sec}s | ${Math.round((s.energy || 0.7) * 100)}% | ${s.note || ''} |`)
        .join('\n');
      parts.push(
        [
          `## [剪辑节奏] ${p.name} (\`${p.id}\`)`,
          `- 分类：${p.category} | 建议 BPM：${p.bpm || '-'} | 切镜频率：${p.cutInterval || '-'} | 适用时长：${p.idealDuration || '-'}`,
          `- 核心思路：${p.description}`,
          p.audioTip ? `- 音画/音效配合：${p.audioTip}` : '',
          p.pairedMotionIds?.length ? `- 推荐搭配动效 ID：${p.pairedMotionIds.map((x) => `\`${x}\``).join(', ')}` : '',
          segLines ? `\n| 阶段 | 分段名称 | 时长 | 能量 | 剪辑与画面要点 |\n| --- | --- | --- | --- | --- |\n${segLines}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      );
    }

    for (const m of foundMotions) {
      const header = [
        `## [动效] ${m.name} (\`${m.id}\`)`,
        `- 分类：${m.category} | 技术栈：${(m.stacks || []).join(', ')} | 画幅：${(m.aspectRatios || []).join(', ')}`,
        `- 说明：${m.description}`,
        m.usageHint ? `- 使用建议：${m.usageHint}` : '',
        m.absolutePath ? `- 本地文件：\`${m.absolutePath}\`` : '',
        m.installCmd ? `- 安装命令：\`${m.installCmd}\`` : '',
        m.repoUrl ? `- 开源地址：${m.repoUrl}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      if (m.code) {
        const lang = m.codeKind === 'skill' ? 'markdown' : 'javascript';
        parts.push(`${header}\n\n\`\`\`${lang}\n${m.code.slice(0, 12000)}\n\`\`\``);
      } else {
        parts.push(header);
      }
    }

    for (const s of foundSfx) {
      parts.push(
        [
          `## [音效] ${s.name} (\`${s.id}\`)`,
          `- 分类：${s.category} | 授权：${s.license || 'CC0'} | 时长：${s.durationSec || '-'}s | 人声下建议电平：${s.underVoiceoverDb ?? -14} dB`,
          s.absoluteAudioPath ? `- 本地音频文件：\`${s.absoluteAudioPath}\`` : '',
          s.syncHint ? `- 踩点/同步建议：${s.syncHint}` : '',
          `- 说明：${s.description}`,
          s.pairedMotionIds?.length ? `- 推荐搭配动效：${s.pairedMotionIds.map((x) => `\`${x}\``).join(', ')}` : '',
          s.sourceUrl ? `- 来源：${s.sourceUrl}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      );
    }

    for (const loc of foundLocal) {
      const fileBlocks = (loc.filesContent || [])
        .slice(0, 4)
        .map((fc) => `### ${fc.rel}\n\`\`\`\n${fc.content.slice(0, 5000)}\n\`\`\``)
        .join('\n\n');
      parts.push(
        `## [本地库资产] ${loc.name} (\`${loc.id}\`)\n- 本地目录：\`${loc.absoluteDir}\`\n- 来源：${loc.sourceUrl || loc.kind}\n- 说明：${loc.description}\n\n${fileBlocks}`
      );
    }

    if (missing.length > 0) {
      parts.push(`未找到以下 ID：${missing.join(', ')}`);
    }

    return {
      content: [{ type: 'text', text: parts.join('\n\n---\n\n') || '未匹配到任何条目。' }],
      structuredContent: {
        found: foundMotions,
        foundUiComponents,
        foundVideoKitScenes,
        foundUiStyles,
        foundKits,
        foundPacings,
        foundSfx,
        foundLocal,
        missing,
      },
    };
  }
);

// 4. Model Tool: Download any motion / vibe skill / pacing / sfx / 21st.dev URL to local library
server.registerTool(
  'download_to_local_library',
  {
    title: '下载素材到本地库',
    description:
      '将指定动效预设、Vibe Motion 技能、剪辑节奏、音效或外部网页/21st.dev 组件下载落盘到本地素材库 local-library/ 目录。',
    inputSchema: {
      kind: z.enum(['motion', 'vibe', 'pacing', 'sfx', 'url']).describe('下载类型'),
      id: z.string().optional().describe('素材 ID（kind 为 motion/vibe/pacing/sfx 时必填）'),
      url: z.string().optional().describe('外部 URL 或 npx shadcn add 命令（kind 为 url 时使用）'),
      title: z.string().optional().describe('自定义名称'),
      note: z.string().optional().describe('备注说明'),
    },
  },
  async (input) => {
    const { entry } = await performLocalDownload(input);
    return {
      content: [
        {
          type: 'text',
          text: `已将「${entry.name}」下载到本地库（目录：\`${path.join(libraryDir, entry.folderRel)}\`，本地 ID：\`${entry.id}\`）。${entry.summary}`,
        },
      ],
      structuredContent: { entry },
    };
  }
);

// 5. Model Tool: Add custom motion
server.registerTool(
  'add_motion_item',
  {
    title: '新增动效入库',
    description: '向本地共享动效库添加或更新一条可复用动效，可选同时写入 presets/<id>.js 源码文件。',
    inputSchema: {
      id: z.string().optional(),
      name: z.string(),
      category: z.string().default('视觉特效'),
      stacks: z.array(z.string()).default(['HTML/Canvas', 'Remotion']),
      aspectRatios: z.array(z.string()).default(['9:16', '16:9']),
      durationSec: z.number().default(2.5),
      tags: z.array(z.string()).default([]),
      description: z.string(),
      usageHint: z.string().optional(),
      previewType: z.string().optional(),
      code: z.string().optional(),
      repoUrl: z.string().optional(),
    },
  },
  async (input) => {
    const catalog = readJson(CATALOG_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'custom');
    let presetFile;
    if (input.code && input.code.trim()) {
      const safeName = `${id.replace(/[^a-zA-Z0-9_-]/g, '_')}.js`;
      presetFile = `presets/${safeName}`;
      const abs = resolveInsideLibrary(presetFile);
      if (abs) {
        ensureDir(path.dirname(abs));
        fs.writeFileSync(abs, input.code, 'utf8');
      }
    }

    const existingIdx = catalog.items.findIndex((i) => i.id === id);
    const nextItem = {
      id,
      name: input.name.trim(),
      source: 'custom',
      category: input.category || '视觉特效',
      stacks: input.stacks?.length ? input.stacks : ['HTML/Canvas', 'Remotion'],
      aspectRatios: input.aspectRatios?.length ? input.aspectRatios : ['9:16', '16:9'],
      durationSec: input.durationSec ?? 2.5,
      previewType: input.previewType || 'custom-spark',
      favorite: existingIdx >= 0 ? Boolean(catalog.items[existingIdx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      usageHint: input.usageHint?.trim() || '',
      ...(presetFile ? { presetFile } : {}),
      ...(input.repoUrl ? { repoUrl: input.repoUrl } : {}),
    };

    if (existingIdx >= 0) catalog.items[existingIdx] = { ...catalog.items[existingIdx], ...nextItem };
    else catalog.items.unshift(nextItem);
    catalog.updatedAt = new Date().toISOString();
    writeJsonAtomic(CATALOG_PATH, catalog);

    return {
      content: [{ type: 'text', text: `已将动效「${nextItem.name}」（ID: \`${id}\`）写入共享动效库。` }],
      structuredContent: { item: nextItem },
    };
  }
);

// 6. Model Tool: Add pacing
server.registerTool(
  'add_pacing_item',
  {
    title: '新增剪辑节奏灵感',
    description: '向本地共享剪辑节奏灵感库（pacing.json）添加或更新一条剪辑节奏结构。',
    inputSchema: {
      id: z.string().optional(),
      name: z.string(),
      category: z.string().default('卡点节奏'),
      bpm: z.number().default(120),
      cutInterval: z.string().default('1.0s ~ 2.0s'),
      idealDuration: z.string().default('30s ~ 60s'),
      tags: z.array(z.string()).default([]),
      description: z.string(),
      audioTip: z.string().default(''),
      pairedMotionIds: z.array(z.string()).default([]),
      refUrl: z.string().optional(),
      segments: z.array(SegmentSchema).optional(),
    },
  },
  async (input) => {
    const pacing = readJson(PACING_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'pace');
    const idx = pacing.items.findIndex((i) => i.id === id);
    const defaultSegments = [
      { label: '开场引入', sec: 1.0, energy: 0.75, color: '#6366F1', note: '快速抛出核心画面或矛盾' },
      { label: '节奏推进', sec: 1.5, energy: 0.85, color: '#38BDF8', note: '紧凑切镜推进信息密度' },
      { label: '爆点落位', sec: 1.0, energy: 1.0, color: '#EC4899', note: '重拍/金句定格收口' },
    ];
    const item = {
      id,
      name: input.name.trim(),
      source: 'custom',
      category: input.category || '卡点节奏',
      bpm: Number(input.bpm) || 120,
      cutInterval: input.cutInterval || '',
      idealDuration: input.idealDuration || '',
      favorite: idx >= 0 ? Boolean(pacing.items[idx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      audioTip: input.audioTip?.trim() || '',
      pairedMotionIds: input.pairedMotionIds || [],
      ...(input.refUrl?.trim() ? { refUrl: input.refUrl.trim() } : {}),
      segments: input.segments?.length ? input.segments : defaultSegments,
    };
    if (idx >= 0) pacing.items[idx] = { ...pacing.items[idx], ...item };
    else pacing.items.unshift(item);
    pacing.updatedAt = new Date().toISOString();
    writeJsonAtomic(PACING_PATH, pacing);

    return {
      content: [{ type: 'text', text: `已将剪辑节奏「${item.name}」（ID: \`${id}\`）收录进剪辑灵感库。` }],
      structuredContent: { item },
    };
  }
);

// 7. Model Tool: Add reference site
server.registerTool(
  'add_reference_item',
  {
    title: '收录动效参考网站',
    description: '向动效参考库添加一条参考网站、开源仓库或灵感资源并持久化到本地 references.json。',
    inputSchema: {
      name: z.string(),
      url: z.string().url(),
      category: z.string().default('动效灵感参考站'),
      tags: z.array(z.string()).default([]),
      description: z.string(),
      favorite: z.boolean().default(false),
      embeddable: z.boolean().default(true),
    },
  },
  async (input) => {
    const refs = readJson(REFERENCES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = slugifyId(input.name, 'ref');
    const item = {
      id,
      name: input.name.trim(),
      url: input.url.trim(),
      category: input.category || '动效灵感参考站',
      tags: input.tags || [],
      description: input.description.trim(),
      favorite: Boolean(input.favorite),
      embeddable: Boolean(input.embeddable ?? true),
    };
    refs.items.unshift(item);
    refs.updatedAt = new Date().toISOString();
    writeJsonAtomic(REFERENCES_PATH, refs);

    return {
      content: [{ type: 'text', text: `已将参考站点「${item.name}」（${item.url}）收录进动效参考库。` }],
      structuredContent: { item },
    };
  }
);

// ============ APP-ONLY TOOLS (called by the UI iframe) ============
const APP_ONLY_META = { ui: { visibility: ['app'] } };

server.registerTool(
  'app_get_state',
  { title: '刷新动效库状态', description: 'App-only', inputSchema: {}, _meta: APP_ONLY_META },
  async () => ({ content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() })
);

server.registerTool(
  'app_toggle_favorite',
  {
    title: '切换收藏状态',
    description: 'App-only: 收藏或取消收藏动效/剪辑节奏/音效/参考站/本地库项目',
    inputSchema: { kind: z.enum(['motion', 'uiStyle', 'reference', 'pacing', 'sfx', 'local']), id: z.string() },
    _meta: APP_ONLY_META,
  },
  async ({ kind, id }) => {
    const targetPath =
      kind === 'motion'
        ? CATALOG_PATH
        : kind === 'uiStyle'
          ? UI_STYLES_PATH
          : kind === 'pacing'
            ? PACING_PATH
            : kind === 'sfx'
              ? SFX_PATH
              : kind === 'local'
                ? LOCAL_LIB_PATH
                : REFERENCES_PATH;
    const data = readJson(targetPath, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const item = data.items.find((x) => x.id === id);
    if (item) {
      item.favorite = !item.favorite;
      data.updatedAt = new Date().toISOString();
      writeJsonAtomic(targetPath, data);
    }
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_download_local',
  {
    title: '一键下载到本地库',
    description: 'App-only: 下载动效、Vibe Motion 技能、剪辑节奏、音效或网页/21st.dev 组件至本地库',
    inputSchema: {
      kind: z.enum(['motion', 'vibe', 'pacing', 'sfx', 'url']),
      id: z.string().optional(),
      url: z.string().optional(),
      title: z.string().optional(),
      note: z.string().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const { entry, state } = await performLocalDownload(input);
    return {
      content: [{ type: 'text', text: 'ok' }],
      structuredContent: { ...state, lastDownloaded: entry },
    };
  }
);

server.registerTool(
  'app_delete_local',
  {
    title: '删除本地库资产',
    description: 'App-only: 移除本地库记录并删除对应目录',
    inputSchema: { id: z.string() },
    _meta: APP_ONLY_META,
  },
  async ({ id }) => {
    const localLib = readJson(LOCAL_LIB_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const target = localLib.items.find((x) => x.id === id);
    const remaining = localLib.items.filter((x) => x.id !== id);
    if (target && !target.fileRel && target.folderRel) {
      const topSegs = target.folderRel.split('/').filter(Boolean);
      const isShared = remaining.some(
        (x) =>
          x.folderRel === target.folderRel ||
          (x.fileRel && x.fileRel.startsWith(target.folderRel + '/')) ||
          (x.folderRel && x.folderRel.startsWith(target.folderRel + '/'))
      );
      if (topSegs.length === 2 && !isShared) {
        const absDir = resolveInsideLibrary(target.folderRel);
        if (absDir && absDir.startsWith(LOCAL_LIB_DIR + path.sep) && fs.existsSync(absDir)) {
          fs.rmSync(absDir, { recursive: true, force: true });
        }
      }
    }
    localLib.items = remaining;
    localLib.updatedAt = new Date().toISOString();
    writeJsonAtomic(LOCAL_LIB_PATH, localLib);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_save_motion',
  {
    title: '界面保存动效',
    description: 'App-only',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      category: z.string().default('视觉特效'),
      stacks: z.array(z.string()).default(['HTML/Canvas', 'Remotion']),
      aspectRatios: z.array(z.string()).default(['9:16', '16:9']),
      durationSec: z.number().default(2.5),
      tags: z.array(z.string()).default([]),
      description: z.string().default(''),
      usageHint: z.string().default(''),
      previewType: z.string().optional(),
      repoUrl: z.string().optional(),
      code: z.string().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const catalog = readJson(CATALOG_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'custom');
    let presetFile;
    if (input.code && input.code.trim()) {
      const safeName = `${id.replace(/[^a-zA-Z0-9_-]/g, '_')}.js`;
      presetFile = `presets/${safeName}`;
      const abs = resolveInsideLibrary(presetFile);
      if (abs) {
        ensureDir(path.dirname(abs));
        fs.writeFileSync(abs, input.code, 'utf8');
      }
    }
    const idx = catalog.items.findIndex((i) => i.id === id);
    const entry = {
      id,
      name: input.name.trim(),
      source: idx >= 0 ? catalog.items[idx].source : 'custom',
      category: input.category || '视觉特效',
      stacks: input.stacks?.length ? input.stacks : ['HTML/Canvas', 'Remotion'],
      aspectRatios: input.aspectRatios?.length ? input.aspectRatios : ['9:16', '16:9'],
      durationSec: Number(input.durationSec) || 2.5,
      previewType: input.previewType || (idx >= 0 ? catalog.items[idx].previewType : 'custom-spark'),
      favorite: idx >= 0 ? Boolean(catalog.items[idx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      usageHint: input.usageHint.trim(),
      ...(presetFile ? { presetFile } : idx >= 0 && catalog.items[idx].presetFile ? { presetFile: catalog.items[idx].presetFile } : {}),
      ...(input.repoUrl?.trim() ? { repoUrl: input.repoUrl.trim() } : {}),
    };
    if (idx >= 0) catalog.items[idx] = { ...catalog.items[idx], ...entry };
    else catalog.items.unshift(entry);
    catalog.updatedAt = new Date().toISOString();
    writeJsonAtomic(CATALOG_PATH, catalog);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_motion',
  { title: '界面删除动效', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const catalog = readJson(CATALOG_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    catalog.items = catalog.items.filter((i) => i.id !== id);
    catalog.updatedAt = new Date().toISOString();
    writeJsonAtomic(CATALOG_PATH, catalog);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_save_pacing',
  {
    title: '界面保存剪辑节奏',
    description: 'App-only',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      category: z.string().default('卡点节奏'),
      bpm: z.number().default(120),
      cutInterval: z.string().default(''),
      idealDuration: z.string().default(''),
      tags: z.array(z.string()).default([]),
      description: z.string().default(''),
      audioTip: z.string().default(''),
      pairedMotionIds: z.array(z.string()).default([]),
      refUrl: z.string().optional(),
      segments: z.array(SegmentSchema).optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const pacing = readJson(PACING_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'pace');
    const idx = pacing.items.findIndex((i) => i.id === id);
    const fallbackSegs = [
      { label: '开场钩子', sec: 0.9, energy: 0.85, color: '#FF3B5C', note: '快速建立冲突与关注' },
      { label: '紧凑推进', sec: 1.5, energy: 0.72, color: '#38BDF8', note: '高频信息或证据切镜' },
      { label: '留白/反转', sec: 0.4, energy: 0.18, color: '#475569', note: '短暂急停蓄力' },
      { label: '高潮落点', sec: 1.2, energy: 1.0, color: '#A855F7', note: '结论重击收口' },
    ];
    const refUrl = input.refUrl?.trim()
      ? /^https?:\/\//i.test(input.refUrl.trim())
        ? input.refUrl.trim()
        : `https://${input.refUrl.trim()}`
      : undefined;

    const entry = {
      id,
      name: input.name.trim(),
      source: idx >= 0 ? pacing.items[idx].source : 'custom',
      category: input.category || '卡点节奏',
      bpm: Number(input.bpm) || 120,
      cutInterval: input.cutInterval.trim(),
      idealDuration: input.idealDuration.trim(),
      favorite: idx >= 0 ? Boolean(pacing.items[idx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      audioTip: input.audioTip.trim(),
      pairedMotionIds: input.pairedMotionIds || [],
      ...(refUrl ? { refUrl } : {}),
      segments: input.segments?.length ? input.segments : idx >= 0 ? pacing.items[idx].segments : fallbackSegs,
    };

    if (idx >= 0) pacing.items[idx] = { ...pacing.items[idx], ...entry };
    else pacing.items.unshift(entry);
    pacing.updatedAt = new Date().toISOString();
    writeJsonAtomic(PACING_PATH, pacing);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_pacing',
  { title: '界面删除剪辑节奏', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const pacing = readJson(PACING_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    pacing.items = pacing.items.filter((i) => i.id !== id);
    pacing.updatedAt = new Date().toISOString();
    writeJsonAtomic(PACING_PATH, pacing);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_save_reference',
  {
    title: '界面保存参考站',
    description: 'App-only',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      url: z.string().min(1),
      category: z.string().default('动效灵感参考站'),
      tags: z.array(z.string()).default([]),
      description: z.string().default(''),
      favorite: z.boolean().optional(),
      embeddable: z.boolean().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const refs = readJson(REFERENCES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'ref');
    const url = /^https?:\/\//i.test(input.url.trim()) ? input.url.trim() : `https://${input.url.trim()}`;
    const idx = refs.items.findIndex((i) => i.id === id);
    const entry = {
      id,
      name: input.name.trim(),
      url,
      category: input.category || '动效灵感参考站',
      tags: input.tags || [],
      description: input.description.trim(),
      favorite: input.favorite ?? (idx >= 0 ? Boolean(refs.items[idx].favorite) : false),
      embeddable: input.embeddable ?? (idx >= 0 ? refs.items[idx].embeddable : true),
    };
    if (idx >= 0) refs.items[idx] = entry;
    else refs.items.unshift(entry);
    refs.updatedAt = new Date().toISOString();
    writeJsonAtomic(REFERENCES_PATH, refs);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_reference',
  { title: '界面删除参考站', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const refs = readJson(REFERENCES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    refs.items = refs.items.filter((i) => i.id !== id);
    refs.updatedAt = new Date().toISOString();
    writeJsonAtomic(REFERENCES_PATH, refs);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_get_motion_code',
  { title: '读取动效本地源码', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const state = getLibraryState();
    const item = state.motions.find((m) => m.id === id);
    if (!item) return { content: [{ type: 'text', text: 'not found' }], structuredContent: { id, found: false, code: null } };
    const info = readMotionCode(item);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: { id, found: true, ...info } };
  }
);

server.registerTool(
  'app_get_sfx_audio',
  {
    title: '读取音效本地音频流（试听用）',
    description: 'App-only: 读取本地 WAV/MP3 音频并编码为 data URI 供面板直接试听',
    inputSchema: { id: z.string() },
    _meta: APP_ONLY_META,
  },
  async ({ id }) => {
    const state = getLibraryState();
    const sfx = state.sfxItems.find((s) => s.id === id);
    if (!sfx || !sfx.absoluteAudioPath || !fs.existsSync(sfx.absoluteAudioPath)) {
      return { content: [{ type: 'text', text: 'not found' }], structuredContent: { id, found: false, dataUri: null } };
    }
    const ext = path.extname(sfx.absoluteAudioPath).toLowerCase();
    const mimeType =
      ext === '.mp3' ? 'audio/mpeg' : ext === '.ogg' ? 'audio/ogg' : ext === '.m4a' ? 'audio/mp4' : 'audio/wav';
    const b64 = fs.readFileSync(sfx.absoluteAudioPath).toString('base64');
    return {
      content: [{ type: 'text', text: 'ok' }],
      structuredContent: { id, found: true, mimeType, dataUri: `data:${mimeType};base64,${b64}` },
    };
  }
);

server.registerTool(
  'search_sfx',
  {
    title: '搜索本地音效库',
    description:
      '按中英文关键词、分类或用途搜索本地素材库中的 320+ CC0 WAV 音效，返回精确音频路径、时长、人声下建议混音电平（underVoiceoverDb）和踩点说明，方便做视频对话直接选用。',
    inputSchema: {
      query: z.string().default('').describe('中英文关键词，支持空格多词（如 "重击 低音" / "whoosh" / "金币" / "键盘"）'),
      category: z.string().optional().describe('可选分类：转场扫风/重击低音/弹窗气泡/UI交互/数据科技/提示氛围/实录书写/生活与庆典'),
      limit: z.number().default(15).describe('返回条数上限'),
    },
  },
  async ({ query = '', category, limit = 15 }) => {
    const state = getLibraryState();
    const SYN = {
      转场: ['whoosh', 'swipe', 'swish', 'zip', 'reverse'],
      扫风: ['whoosh', 'reverse', 'swish'],
      滑屏: ['swipe', 'slide', 'card'],
      重击: ['impact', 'hit', 'drum', 'boom', 'slam'],
      盖章: ['impact', 'hit', 'heavy'],
      低音: ['bass', 'boom', 'sub', '808', 'deep'],
      气泡: ['pop', 'bubble', 'bounce'],
      点击: ['click', 'tap', 'button', 'interface'],
      鼠标: ['click', 'tap', 'button', 'interface'],
      键盘: ['keyboard', 'typing', 'key'],
      打字: ['keyboard', 'typing', 'key'],
      手机: ['phone', 'dial', 'vibrate', 'notification'],
      快门: ['camera', 'shutter', 'click'],
      金币: ['coin', 'cash', 'register', 'money'],
      钱: ['money', 'coin', 'cash', 'register'],
      微信: ['notification', 'alert', 'chime', 'pop'],
      通知: ['notification', 'alert', 'chime', 'ding'],
      提示: ['tone', 'ding', 'chime', 'notification', 'bell'],
      数据: ['data', 'bar', 'counter', 'digital'],
      科技: ['digital', 'blip', 'scan', 'glitch'],
      故障: ['glitch', 'digital', 'error'],
      推升: ['riser', 'ascend', 'reverse'],
      写字: ['writing', 'chalk', 'pen', 'marker'],
      倒计时: ['time', 'clock', 'tick', 'alarm'],
      欢呼: ['celebration', 'applause', 'cheer'],
      掌声: ['applause', 'cheer', 'celebration'],
      烟花: ['fireworks', 'confetti', 'burst'],
      扫光: ['shimmer', 'sparkle', 'glint'],
      柔和: ['soft', 'light', 'gentle', 'warm', 'smooth'],
      强劲: ['hard', 'heavy', 'big', 'deep'],
    };
    const tokens = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const scoreItem = (s) => {
      if (!tokens.length) return s.favorite ? 2 : 1;
      const primary = `${s.id} ${s.name} ${s.enName || ''}`.toLowerCase();
      const meta = `${s.subGroup || ''} ${s.category} ${(s.tags || []).join(' ')}`.toLowerCase();
      const body = `${s.description || ''} ${s.useFor || ''}`.toLowerCase();
      const kw = `${s.searchKeywords || ''}`.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        const alts = SYN[t] || [];
        if (primary.includes(t)) score += 100;
        else if (meta.includes(t)) score += 45;
        else if (alts.some((a) => primary.includes(a))) score += 40;
        else if (body.includes(t)) score += 20;
        else if (alts.some((a) => meta.includes(a))) score += 18;
        else if (kw.includes(t)) score += 10;
        else if (alts.some((a) => body.includes(a) || kw.includes(a))) score += 8;
        else return 0;
      }
      return score + (s.favorite ? 2 : 0);
    };
    const scored = [];
    for (const s of state.sfxItems) {
      if (category && category !== '全部' && s.category !== category) continue;
      const sc = scoreItem(s);
      if (sc > 0) scored.push({ s, sc });
    }
    if (tokens.length) scored.sort((a, b) => b.sc - a.sc);
    const matched = scored.map((x) => x.s);
    const top = matched.slice(0, Math.min(50, Math.max(1, limit)));
    const lines = top.map(
      (s, i) =>
        `${i + 1}. **${s.name}** (\`${s.id}\`) | ${s.category} | ${s.durationSec}s | 人声下 ${s.underVoiceoverDb ?? -14}dB | \`${s.absoluteAudioPath || s.fileRel}\``
    );
    return {
      content: [
        {
          type: 'text',
          text:
            lines.length > 0
              ? `搜索「${query || '全部'}」命中 ${matched.length} 个本地 CC0 音效（展示前 ${top.length} 个）：\n\n${lines.join('\n')}`
              : `未在本地音效库找到匹配「${query}」的音效。`,
        },
      ],
      structuredContent: { totalMatched: matched.length, items: top },
    };
  }
);

server.registerTool(
  'add_sfx_item',
  {
    title: '新增音效到素材库',
    description: '向本地共享素材库的音效库（sfx.json）添加或更新一条音效，支持传入音频下载 URL（自动下载至 sfx/）或本地相对路径。',
    inputSchema: {
      id: z.string().optional(),
      name: z.string(),
      category: z.string().default('转场扫风'),
      license: z.string().default('CC0 免费商用免署名'),
      durationSec: z.number().default(0.5),
      underVoiceoverDb: z.number().default(-14),
      tags: z.array(z.string()).default([]),
      description: z.string(),
      syncHint: z.string().optional(),
      audioUrl: z.string().optional().describe('可选：直接下载音频文件到 sfx/ 目录'),
      sourceUrl: z.string().optional(),
      fileRel: z.string().optional(),
    },
  },
  async (input) => {
    const sfxData = readJson(SFX_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'sfx');
    let fileRel = input.fileRel || '';
    let bytes = 0;

    if (input.audioUrl && /^https?:\/\//i.test(input.audioUrl.trim())) {
      try {
        const res = await fetchWithTimeout(input.audioUrl.trim(), {}, 12000);
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          const urlPath = new URL(input.audioUrl.trim()).pathname;
          const ext = path.extname(urlPath) || '.wav';
          const outName = `${id.replace(/[^a-zA-Z0-9_-]/g, '_')}${ext}`;
          ensureDir(SFX_DIR);
          fs.writeFileSync(path.join(SFX_DIR, outName), buf);
          fileRel = `sfx/${outName}`;
          bytes = buf.length;
        }
      } catch {}
    }

    const idx = sfxData.items.findIndex((x) => x.id === id);
    const entry = {
      id,
      name: input.name.trim(),
      source: 'custom',
      license: input.license || 'CC0 免费商用免署名',
      category: input.category || '转场扫风',
      durationSec: Number(input.durationSec) || 0.5,
      underVoiceoverDb: Number(input.underVoiceoverDb ?? -14),
      syncHint: input.syncHint || '',
      fileRel: fileRel || (idx >= 0 ? sfxData.items[idx].fileRel : ''),
      bytes: bytes || (idx >= 0 ? sfxData.items[idx].bytes : 0),
      peaks: idx >= 0 && sfxData.items[idx].peaks ? sfxData.items[idx].peaks : [0.2, 0.5, 0.9, 0.7, 0.4, 0.85, 0.6, 0.3, 0.5, 0.2],
      favorite: idx >= 0 ? Boolean(sfxData.items[idx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      sourceUrl: input.sourceUrl || input.audioUrl || '',
    };
    if (idx >= 0) sfxData.items[idx] = { ...sfxData.items[idx], ...entry };
    else sfxData.items.unshift(entry);
    sfxData.updatedAt = new Date().toISOString();
    writeJsonAtomic(SFX_PATH, sfxData);
    return {
      content: [{ type: 'text', text: `已将音效「${entry.name}」（ID: \`${id}\`）收录进素材库音效分类。` }],
      structuredContent: { item: entry },
    };
  }
);

server.registerTool(
  'app_save_sfx',
  {
    title: '界面保存音效',
    description: 'App-only: 在右侧界面新增或编辑音效条目（支持填音频直链自动下载到 sfx/）',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      category: z.string().default('转场扫风'),
      license: z.string().default('CC0 免费商用'),
      durationSec: z.number().default(0.5),
      underVoiceoverDb: z.number().default(-14),
      tags: z.array(z.string()).default([]),
      description: z.string().default(''),
      audioUrl: z.string().optional(),
      sourceUrl: z.string().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const sfxData = readJson(SFX_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'sfx');
    let fileRel = '';
    let bytes = 0;

    if (input.audioUrl && /^https?:\/\//i.test(input.audioUrl.trim())) {
      try {
        const res = await fetchWithTimeout(input.audioUrl.trim(), {}, 12000);
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          const ext = path.extname(new URL(input.audioUrl.trim()).pathname) || '.wav';
          const outName = `${id.replace(/[^a-zA-Z0-9_-]/g, '_')}${ext}`;
          ensureDir(SFX_DIR);
          fs.writeFileSync(path.join(SFX_DIR, outName), buf);
          fileRel = `sfx/${outName}`;
          bytes = buf.length;
        }
      } catch {}
    }

    const idx = sfxData.items.findIndex((x) => x.id === id);
    const entry = {
      id,
      name: input.name.trim(),
      source: idx >= 0 ? sfxData.items[idx].source : 'custom',
      license: input.license || 'CC0 免费商用',
      category: input.category || '转场扫风',
      durationSec: Number(input.durationSec) || 0.5,
      underVoiceoverDb: Number(input.underVoiceoverDb ?? -14),
      syncHint: idx >= 0 ? sfxData.items[idx].syncHint || '' : '',
      fileRel: fileRel || (idx >= 0 ? sfxData.items[idx].fileRel : ''),
      bytes: bytes || (idx >= 0 ? sfxData.items[idx].bytes : 0),
      peaks: idx >= 0 && sfxData.items[idx].peaks ? sfxData.items[idx].peaks : [0.22, 0.58, 0.95, 0.82, 0.54, 0.72, 0.45, 0.3, 0.18, 0.12],
      favorite: idx >= 0 ? Boolean(sfxData.items[idx].favorite) : false,
      tags: input.tags || [],
      description: input.description.trim(),
      sourceUrl: input.sourceUrl?.trim() || input.audioUrl?.trim() || (idx >= 0 ? sfxData.items[idx].sourceUrl : ''),
    };
    if (idx >= 0) sfxData.items[idx] = { ...sfxData.items[idx], ...entry };
    else sfxData.items.unshift(entry);
    sfxData.updatedAt = new Date().toISOString();
    writeJsonAtomic(SFX_PATH, sfxData);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_sfx',
  { title: '界面删除音效', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const sfxData = readJson(SFX_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    sfxData.items = sfxData.items.filter((x) => x.id !== id);
    sfxData.updatedAt = new Date().toISOString();
    writeJsonAtomic(SFX_PATH, sfxData);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

// ============ UI STYLES & PROJECT STYLE KITS (MODEL + APP TOOLS) ============
server.registerTool(
  'get_style_kit',
  {
    title: '读取项目风格锁（Style Kit）',
    description:
      '读取指定或当前激活的项目风格方案（单风格锁或 2~3 风格色板），返回完整展开的 UI 风格 Design Tokens 与 5 槽位本地 CC0 音效绝对路径，供做视频对话严格保持跨镜头与跨视频视觉一致。',
    inputSchema: {
      id: z.string().optional().describe('可选：指定 Style Kit ID；省略则返回当前激活的方案或全部可用方案列表'),
    },
  },
  async ({ id } = {}) => {
    const state = getLibraryState();
    const uiMap = new Map((state.uiStyles || []).map((u) => [u.id, u]));
    const sfxMap = new Map((state.sfxItems || []).map((s) => [s.id, s]));
    const targetId = id || state.activeKitId;
    const kit = targetId ? (state.styleKits || []).find((k) => k.id === targetId) : null;
    if (!kit) {
      const listTxt = (state.styleKits || [])
        .map((k) => `- \`${k.id}\` **${k.name}** (${k.mode === 'single' ? '单风格锁' : '多风格色板'})：${k.description}`)
        .join('\n');
      return {
        content: [{ type: 'text', text: `当前未锁定项目风格方案（自由模式）。可用方案：\n${listTxt}` }],
        structuredContent: { activeKitId: state.activeKitId, kits: state.styleKits },
      };
    }
    const expandedRoles = (kit.roles || []).map((r) => ({ ...r, uiStyle: uiMap.get(r.uiStyleId) || null }));
    const expandedSfx = {};
    for (const [slot, sid] of Object.entries(kit.sfxPalette || {})) {
      expandedSfx[slot] = sfxMap.get(sid) || { id: sid };
    }
    const txt = [
      `# 项目风格锁：${kit.name} (\`${kit.id}\`)`,
      `- 模式：${kit.mode === 'single' ? '单风格锁定（全片统一）' : `限定 ${expandedRoles.length} 风格色板`}`,
      `- 说明：${kit.description}`,
      `## 锁定 UI 风格角色与 Design Tokens`,
      ...expandedRoles.map((r) => {
        const ds = r.uiStyle?.designSpec;
        return [
          `### ${r.label}（占比 ${r.ratio || '-'}）→ ${r.uiStyle?.name || r.uiStyleId}`,
          r.uiStyle?.previewImagePath ? `- 🖼️ 参考原图（务必先用 read_file 查看原画/原页面再复刻）：\`${r.uiStyle.previewImagePath}\`` : '',
          `- 适用场景：${r.note || ''}`,
          r.uiStyle?.uiArchetype ? `- 结构原型：\`${r.uiStyle.uiArchetype}\` | 细微母题：\`${ds?.microMotif || '-'}\`` : '',
          r.uiStyle?.brushwork ? `- 🖌️ 笔触与肌理：${r.uiStyle.brushwork}` : '',
          r.uiStyle?.atmosphere ? `- 🌫️ 整体氛围感：${r.uiStyle.atmosphere}` : '',
          ds?.containerShape ? `- 容器造型：${ds.containerShape}` : '',
          ds?.ornaments?.length ? `- 标志装饰：${ds.ornaments.join(' · ')}` : '',
          ds?.microDetails?.length ? `- 细微工艺：${ds.microDetails.join('；')}` : '',
          `\`\`\`json\n${JSON.stringify(r.uiStyle?.tokens || {}, null, 2)}\n\`\`\``,
        ]
          .filter(Boolean)
          .join('\n');
      }),
      `## 默认 5 槽位本地 CC0 音效`,
      ...Object.entries(expandedSfx).map(
        ([slot, s]) => `- **${slot}**：${s.name || s.id} | \`${s.absoluteAudioPath || s.fileRel || ''}\` | 人声下 ${s.underVoiceoverDb ?? -14}dB`
      ),
    ].join('\n\n');
    return {
      content: [{ type: 'text', text: txt }],
      structuredContent: { kit, expandedRoles, expandedSfx },
    };
  }
);

server.registerTool(
  'save_style_kit',
  {
    title: '保存/更新项目风格锁（Style Kit）',
    description: '新建或更新一个项目风格方案（单风格锁或 2~3 风格角色色板），持久化到 style-kits.json。',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      mode: z.enum(['single', 'palette']).default('single'),
      description: z.string().default(''),
      roles: z
        .array(
          z.object({
            role: z.string().default('primary'),
            label: z.string(),
            ratio: z.string().default('100%'),
            uiStyleId: z.string(),
            note: z.string().default(''),
          })
        )
        .min(1),
      sfxPalette: z.record(z.string(), z.string()).optional(),
      defaultPacingId: z.string().optional(),
      activate: z.boolean().default(true),
    },
  },
  async (input) => {
    const kitsData = readJson(STYLE_KITS_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), activeKitId: null, items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'kit');
    const idx = kitsData.items.findIndex((x) => x.id === id);
    const uiData = readJson(UI_STYLES_PATH, { items: [] });
    const primaryUi = uiData.items.find((u) => u.id === input.roles[0]?.uiStyleId);
    const entry = {
      id,
      name: input.name.trim(),
      mode: input.roles.length > 1 ? 'palette' : input.mode,
      description: input.description.trim() || `${input.roles.map((r) => r.label).join(' + ')} 项目风格方案`,
      roles: input.roles,
      sfxPalette: input.sfxPalette || primaryUi?.recommendedSfx || (idx >= 0 ? kitsData.items[idx].sfxPalette : {}),
      defaultPacingId: input.defaultPacingId || (idx >= 0 ? kitsData.items[idx].defaultPacingId : 'pace-3sec-hook-punch'),
    };
    if (idx >= 0) kitsData.items[idx] = entry;
    else kitsData.items.unshift(entry);
    if (input.activate) kitsData.activeKitId = id;
    kitsData.updatedAt = new Date().toISOString();
    writeJsonAtomic(STYLE_KITS_PATH, kitsData);
    return {
      content: [{ type: 'text', text: `已保存项目风格方案「${entry.name}」（ID: \`${id}\`）${input.activate ? '并设为当前锁定方案' : ''}。` }],
      structuredContent: { kit: entry, activeKitId: kitsData.activeKitId },
    };
  }
);

server.registerTool(
  'add_ui_style',
  {
    title: '新增 UI 风格皮肤到素材库',
    description: '向 ui-styles.json 添加或更新一套可执行 UI 风格 Design Token 皮肤。',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      enName: z.string().optional(),
      category: z.string().default('极简美学'),
      cardVariant: z.string().default('glass-light'),
      description: z.string(),
      usageHint: z.string().optional(),
      tags: z.array(z.string()).default([]),
      tokens: z.record(z.string(), z.any()),
      recommendedSfx: z.record(z.string(), z.string()).optional(),
    },
  },
  async (input) => {
    const data = readJson(UI_STYLES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'ui');
    const idx = data.items.findIndex((x) => x.id === id);
    const entry = {
      id,
      name: input.name.trim(),
      enName: input.enName || input.name.trim(),
      category: input.category || '极简美学',
      favorite: idx >= 0 ? Boolean(data.items[idx].favorite) : false,
      cardVariant: input.cardVariant || 'glass-light',
      sfxMood: 'custom',
      tags: input.tags || [],
      description: input.description.trim(),
      usageHint: input.usageHint || '',
      referenceLibraries: [],
      tokens: input.tokens || {},
      recommendedSfx: input.recommendedSfx || (idx >= 0 ? data.items[idx].recommendedSfx : {}),
    };
    if (idx >= 0) data.items[idx] = { ...data.items[idx], ...entry };
    else data.items.unshift(entry);
    data.updatedAt = new Date().toISOString();
    writeJsonAtomic(UI_STYLES_PATH, data);
    return {
      content: [{ type: 'text', text: `已保存 UI 风格「${entry.name}」（ID: \`${id}\`）。` }],
      structuredContent: { item: entry },
    };
  }
);

server.registerTool(
  'app_set_active_kit',
  {
    title: '切换当前项目风格锁',
    description: 'App-only: 切换或解除当前激活的 Style Kit',
    inputSchema: { kitId: z.string().nullable() },
    _meta: APP_ONLY_META,
  },
  async ({ kitId }) => {
    const kitsData = readJson(STYLE_KITS_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), activeKitId: null, items: [] });
    kitsData.activeKitId = kitId || null;
    kitsData.updatedAt = new Date().toISOString();
    writeJsonAtomic(STYLE_KITS_PATH, kitsData);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_save_style_kit',
  {
    title: '界面保存项目风格方案',
    description: 'App-only',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      mode: z.enum(['single', 'palette']).default('single'),
      description: z.string().default(''),
      roles: z.array(
        z.object({
          role: z.string().default('primary'),
          label: z.string(),
          ratio: z.string().default('100%'),
          uiStyleId: z.string(),
          note: z.string().default(''),
        })
      ).min(1),
      activate: z.boolean().default(true),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const kitsData = readJson(STYLE_KITS_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), activeKitId: null, items: [] });
    const uiData = readJson(UI_STYLES_PATH, { items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'kit');
    const idx = kitsData.items.findIndex((x) => x.id === id);
    const primaryUi = uiData.items.find((u) => u.id === input.roles[0]?.uiStyleId);
    const entry = {
      id,
      name: input.name.trim(),
      mode: input.roles.length > 1 ? 'palette' : 'single',
      description: input.description.trim() || `${input.roles.map((r) => r.label).join(' + ')} 风格锁`,
      roles: input.roles,
      sfxPalette: primaryUi?.recommendedSfx || (idx >= 0 ? kitsData.items[idx].sfxPalette : {}),
      defaultPacingId: idx >= 0 ? kitsData.items[idx].defaultPacingId : 'pace-3sec-hook-punch',
    };
    if (idx >= 0) kitsData.items[idx] = entry;
    else kitsData.items.unshift(entry);
    if (input.activate) kitsData.activeKitId = id;
    kitsData.updatedAt = new Date().toISOString();
    writeJsonAtomic(STYLE_KITS_PATH, kitsData);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_style_kit',
  { title: '界面删除项目风格方案', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const kitsData = readJson(STYLE_KITS_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), activeKitId: null, items: [] });
    kitsData.items = kitsData.items.filter((x) => x.id !== id);
    if (kitsData.activeKitId === id) kitsData.activeKitId = null;
    kitsData.updatedAt = new Date().toISOString();
    writeJsonAtomic(STYLE_KITS_PATH, kitsData);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_save_ui_style',
  {
    title: '界面保存 UI 风格皮肤',
    description: 'App-only',
    inputSchema: {
      id: z.string().optional(),
      name: z.string().min(1),
      category: z.string().default('极简美学'),
      cardVariant: z.string().default('glass-light'),
      description: z.string().default(''),
      usageHint: z.string().default(''),
      tags: z.array(z.string()).default([]),
      bg: z.string().default('#F5F5F7'),
      surface: z.string().default('#FFFFFF'),
      border: z.string().default('#E4E4E7'),
      text: z.string().default('#111827'),
      accent: z.string().default('#0071E3'),
      accent2: z.string().default('#38BDF8'),
      radius: z.number().default(16),
      mode: z.enum(['light', 'dark']).default('light'),
    },
    _meta: APP_ONLY_META,
  },
  async (input) => {
    const data = readJson(UI_STYLES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    const id = input.id?.trim() || slugifyId(input.name, 'ui');
    const idx = data.items.findIndex((x) => x.id === id);
    const prev = idx >= 0 ? data.items[idx] : null;
    const isHard = input.cardVariant === 'pixel-arcade' || input.cardVariant === 'pixel-os' || input.cardVariant === 'brutal-hard';
    const entry = {
      id,
      name: input.name.trim(),
      enName: prev?.enName || input.name.trim(),
      category: input.category || '极简美学',
      favorite: prev ? Boolean(prev.favorite) : false,
      cardVariant: input.cardVariant || 'glass-light',
      sfxMood: prev?.sfxMood || (isHard ? 'pixel-arcade' : 'minimal-crisp'),
      tags: input.tags || [],
      description: input.description.trim() || '自定义 UI 风格皮肤',
      usageHint: input.usageHint.trim() || '',
      referenceLibraries: prev?.referenceLibraries || [],
      tokens: {
        ...(prev?.tokens || {}),
        mode: input.mode,
        bg: input.bg,
        bg2: input.bg,
        pattern: isHard ? 'pixel-grid' : input.mode === 'light' ? 'hairline-grid' : 'aurora-dots',
        surface: input.surface,
        surfaceSolid: input.surface,
        border: input.border,
        borderWidth: isHard ? 3 : 1,
        radius: Number(input.radius) || 0,
        shadow: isHard ? `5px 5px 0px ${input.mode === 'dark' ? '#05060D' : '#111111'}` : '0 16px 36px rgba(15,23,42,0.12)',
        shadowOffset: isHard ? 5 : 0,
        text: input.text,
        textMuted: input.mode === 'dark' ? '#94A3B8' : '#64748B',
        accent: input.accent,
        accent2: input.accent2,
        danger: '#EF4444',
        success: '#10B981',
        fontHeading: isHard ? "ui-monospace, 'PingFang SC', monospace" : "'SF Pro Display', 'PingFang SC', system-ui, sans-serif",
        fontMono: 'ui-monospace, monospace',
      },
      recommendedSfx: prev?.recommendedSfx || {
        whoosh: 'sfx-whoosh-fast-soft',
        pop: 'sfx-pop-medium-bubble',
        impact: 'sfx-impact-deep-soft',
        click: 'sfx-click-button-soft',
        data: 'sfx-data-bar-grow',
      },
    };
    if (idx >= 0) data.items[idx] = entry;
    else data.items.unshift(entry);
    data.updatedAt = new Date().toISOString();
    writeJsonAtomic(UI_STYLES_PATH, data);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

server.registerTool(
  'app_delete_ui_style',
  { title: '界面删除 UI 风格', description: 'App-only', inputSchema: { id: z.string() }, _meta: APP_ONLY_META },
  async ({ id }) => {
    const data = readJson(UI_STYLES_PATH, { version: '1.0.0', updatedAt: new Date().toISOString(), items: [] });
    data.items = data.items.filter((x) => x.id !== id);
    data.updatedAt = new Date().toISOString();
    writeJsonAtomic(UI_STYLES_PATH, data);
    return { content: [{ type: 'text', text: 'ok' }], structuredContent: getLibraryState() };
  }
);

// ============ V4 WORKBENCH TOOLS (MODEL + APP DUAL VISIBILITY) ============

const UI_SEARCH_SYNONYMS = {
  卡片: ['card', 'bento', 'panel', 'tile', 'stack'],
  图表: ['chart', 'bar', 'area', 'line', 'donut', 'spark', 'analytics', 'graph'],
  柱状图: ['bar', 'chart'],
  折线图: ['line', 'area', 'chart'],
  数据: ['data', 'chart', 'metric', 'kpi', 'counter', 'number', 'stat', 'gauge'],
  数字: ['number', 'counter', 'count', 'ticker', 'metric'],
  按钮: ['button', 'cta', 'toggle', 'switch', 'magnetic'],
  开关: ['switch', 'toggle'],
  极光: ['aurora', 'gradient', 'glow', 'beam', 'mesh'],
  背景: ['background', 'aurora', 'grid', 'dot', 'particle', 'stars', 'beam', 'mesh', 'wave'],
  终端: ['terminal', 'code', 'cli', 'command'],
  代码: ['code', 'terminal', 'diff', 'editor'],
  手机: ['iphone', 'phone', 'mobile', 'android', 'device', 'island'],
  苹果: ['apple', 'iphone', 'mac', 'safari', 'island', 'dock', 'glass'],
  通知: ['notification', 'toast', 'alert', 'banner', 'badge'],
  弹窗: ['dialog', 'modal', 'drawer', 'sheet', 'popover'],
  聊天: ['chat', 'message', 'bubble', 'ai'],
  对话: ['chat', 'message', 'ai', 'agent'],
  价格: ['pricing', 'price', 'credit', 'card', 'plan'],
  时间轴: ['timeline', 'gantt', 'stepper', 'calendar'],
  看板: ['kanban', 'board', 'dashboard', 'table'],
  进度: ['progress', 'gauge', 'radial', 'loader', 'spinner', 'tracker'],
  文字: ['text', 'title', 'typing', 'typewriter', 'marquee', 'word', 'glitch', 'blur'],
  标题: ['text', 'title', 'heading', 'shiny', 'gradient'],
  玻璃: ['glass', 'blur', 'frosted', 'liquid'],
  像素: ['pixel', 'retro', 'brutal'],
  粗野: ['brutal', 'neobrutalism', 'hard'],
  搜索: ['search', 'command', 'autocomplete', 'combobox', 'input'],
  对比: ['compare', 'comparison', 'diff', 'versus', 'split'],
  导航: ['dock', 'navbar', 'sidebar', 'tabs', 'menu', 'breadcrumb'],
  特效: ['beam', 'shine', 'glow', 'confetti', 'fireworks', 'tilt', 'orbit', 'lens', 'spotlight'],
};

function resolveExecutableFfmpeg() {
  const candidates = [
    path.join(STUDIO_CORE_DIR, 'node_modules', 'ffmpeg-static', 'ffmpeg'),
    path.join(WORKSPACE_DIR, '万象棋钻石经济', 'node_modules', 'ffmpeg-static', 'ffmpeg'),
  ];
  for (const bin of candidates) {
    try {
      fs.accessSync(bin, fs.constants.X_OK);
      return bin;
    } catch {}
  }
  return 'ffmpeg';
}

function resolveAudioPathSafe(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  const candidates = path.isAbsolute(trimmed)
    ? [trimmed]
    : [
        path.resolve(WORKSPACE_DIR, trimmed),
        path.resolve(libraryDir, trimmed),
      ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

function execFileBuffer(bin, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(bin, args, { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024, timeout: 25000, ...opts }, (err, stdout, stderr) => {
      if (err) {
        const msg = stderr ? stderr.toString('utf8').trim() : err.message;
        reject(new Error(msg || err.message));
        return;
      }
      resolve(stdout);
    });
  });
}

async function builtinAnalyzeBgmRhythm(absAudioPath, hintBpm) {
  const ffmpegBin = resolveExecutableFfmpeg();
  const sampleRate = 16000;
  const pcmBuf = await execFileBuffer(ffmpegBin, [
    '-v',
    'error',
    '-i',
    absAudioPath,
    '-ac',
    '1',
    '-ar',
    String(sampleRate),
    '-f',
    's16le',
    'pipe:1',
  ]);

  const totalSamples = Math.floor(pcmBuf.length / 2);
  if (totalSamples < sampleRate * 0.5) {
    throw new Error('音频过短或解码后无有效 PCM 采样');
  }
  const durationSec = Number((totalSamples / sampleRate).toFixed(2));
  const energyWindowSec = 0.25;
  const winSamples = Math.floor(sampleRate * energyWindowSec);
  const rawRms = [];

  for (let start = 0; start < totalSamples; start += winSamples) {
    const end = Math.min(totalSamples, start + winSamples);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const v = pcmBuf.readInt16LE(i * 2) / 32768;
      sumSq += v * v;
    }
    rawRms.push(Math.sqrt(sumSq / Math.max(1, end - start)));
  }

  const sortedRms = [...rawRms].sort((a, b) => a - b);
  const p98 = sortedRms[Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.98))] || 1e-6;
  const energyCurve = rawRms.map((v) => Number(Math.min(1, v / Math.max(p98, 1e-6)).toFixed(3)));

  // Onset envelope at 50Hz (20ms hop) for BPM estimation
  const hop = Math.floor(sampleRate * 0.02);
  const env = [];
  for (let start = 0; start + hop <= totalSamples; start += hop) {
    let sumSq = 0;
    for (let i = start; i < start + hop; i += 2) {
      const v = pcmBuf.readInt16LE(i * 2) / 32768;
      sumSq += v * v;
    }
    env.push(Math.sqrt(sumSq / Math.max(1, hop / 2)));
  }
  const onset = new Float32Array(env.length);
  for (let i = 1; i < env.length; i++) {
    onset[i] = Math.max(0, env[i] - env[i - 1]);
  }

  const minBpm = hintBpm ? Math.max(60, Math.round(hintBpm - 18)) : 80;
  const maxBpm = hintBpm ? Math.min(180, Math.round(hintBpm + 18)) : 160;
  const envRate = sampleRate / hop; // 50 Hz
  let bestBpm = hintBpm ? Math.round(hintBpm) : 120;
  let bestScore = -1;
  const maxOnsetN = Math.min(onset.length, Math.floor(envRate * 90)); // analyze up to 90s for speed

  for (let bpmCand = minBpm; bpmCand <= maxBpm; bpmCand++) {
    const lag = Math.round((60 / bpmCand) * envRate);
    if (lag < 5 || lag * 2 >= maxOnsetN) continue;
    let corr = 0;
    let corr2 = 0;
    const limit = maxOnsetN - lag * 2;
    for (let i = 0; i < limit; i++) {
      corr += onset[i] * onset[i + lag];
      corr2 += onset[i] * onset[i + lag * 2];
    }
    let score = (corr + 0.5 * corr2) / Math.max(1, limit);
    // Slight preference for typical Douyin 100-136 BPM or near hintBpm
    if (hintBpm) {
      const dist = Math.abs(bpmCand - hintBpm);
      score *= 1 + Math.max(0, (12 - dist) / 40);
    } else if (bpmCand >= 100 && bpmCand <= 136) {
      score *= 1.12;
    }
    if (score > bestScore) {
      bestScore = score;
      bestBpm = bpmCand;
    }
  }

  const bpm = hintBpm && Math.abs(bestBpm - hintBpm) <= 3 ? Number(hintBpm) : bestBpm;
  const secPerBeat = Number((60 / bpm).toFixed(4));

  // Estimate beat phase offset (0..secPerBeat)
  const lagFrames = Math.max(1, Math.round(secPerBeat * envRate));
  let bestPhase = 0;
  let bestPhaseSum = -1;
  for (let p = 0; p < lagFrames; p++) {
    let s = 0;
    for (let i = p; i < maxOnsetN; i += lagFrames) s += onset[i];
    if (s > bestPhaseSum) {
      bestPhaseSum = s;
      bestPhase = p;
    }
  }
  const beatOffsetSec = Number((bestPhase / envRate).toFixed(3));

  // Detect high-energy Drop timestamps
  const drops = [];
  for (let i = 4; i < energyCurve.length; i++) {
    const cur = energyCurve[i];
    const prevAvg = (energyCurve[i - 4] + energyCurve[i - 3] + energyCurve[i - 2] + energyCurve[i - 1]) / 4;
    const nextAvg = energyCurve[Math.min(energyCurve.length - 1, i + 1)];
    const jump = cur - prevAvg;
    if (cur >= 0.66 && jump >= 0.2 && nextAvg >= 0.52) {
      const t = Number((i * energyWindowSec).toFixed(2));
      if (drops.length === 0 || t - drops[drops.length - 1].t >= 3.5) {
        drops.push({ t, energy: Number(cur.toFixed(3)), jump: Number(jump.toFixed(3)) });
      }
    }
  }

  // Detect quiet Breakdown / Silence valleys
  const valleys = [];
  let vStart = -1;
  for (let i = 0; i <= energyCurve.length; i++) {
    const low = i < energyCurve.length && energyCurve[i] < 0.3;
    if (low && vStart < 0) vStart = i;
    if (!low && vStart >= 0) {
      const len = i - vStart;
      if (len >= 4) {
        valleys.push({
          startSec: Number((vStart * energyWindowSec).toFixed(2)),
          endSec: Number((i * energyWindowSec).toFixed(2)),
          durationSec: Number((len * energyWindowSec).toFixed(2)),
        });
      }
      vStart = -1;
    }
  }

  // Build readable 4-8s energy segments
  const segWindows = Math.max(12, Math.min(32, Math.round(energyCurve.length / 8)));
  const segments = [];
  for (let s = 0; s < energyCurve.length; s += segWindows) {
    const e = Math.min(energyCurve.length, s + segWindows);
    let sum = 0;
    for (let i = s; i < e; i++) sum += energyCurve[i];
    const avg = sum / Math.max(1, e - s);
    const startSec = Number((s * energyWindowSec).toFixed(2));
    const endSec = Number(Math.min(durationSec, e * energyWindowSec).toFixed(2));
    const hasDrop = drops.some((d) => d.t >= startSec && d.t < endSec);
    const type =
      s === 0 && avg < 0.55
        ? 'intro'
        : hasDrop || avg >= 0.72
          ? 'drop'
          : avg < 0.35
            ? 'breakdown'
            : e >= energyCurve.length
              ? 'outro'
              : 'buildup';
    const labelMap = { intro: '前奏铺垫', buildup: '节奏推进', drop: '高能副歌 / Drop', breakdown: '低能留白 / 反转', outro: '尾声收口' };
    segments.push({
      startSec,
      endSec,
      avgEnergy: Number(avg.toFixed(3)),
      type,
      label: labelMap[type],
    });
  }

  // Recommend best ~24s slice around strongest drop or highest-energy span
  let recStart = 0;
  if (drops.length > 0) {
    recStart = Math.max(0, Number((drops[0].t - 4 * secPerBeat).toFixed(2)));
  } else {
    let bestWinAvg = -1;
    const span = Math.min(energyCurve.length, Math.round(24 / energyWindowSec));
    for (let i = 0; i + span <= energyCurve.length; i += 4) {
      let sum = 0;
      for (let j = i; j < i + span; j++) sum += energyCurve[j];
      if (sum / span > bestWinAvg) {
        bestWinAvg = sum / span;
        recStart = Number((i * energyWindowSec).toFixed(2));
      }
    }
  }
  const recEnd = Number(Math.min(durationSec, recStart + 24).toFixed(2));

  return {
    ok: true,
    audioPath: absAudioPath,
    durationSec,
    bpm,
    secPerBeat,
    beatOffsetSec,
    energyWindowSec,
    energyCurve,
    drops,
    dropTimestamps: drops.map((d) => d.t),
    valleys,
    segments,
    recommendedSlice: {
      startSec: recStart,
      endSec: recEnd,
      reason: drops.length > 0 ? `在 ${drops[0].t}s 处检测到首个强 Drop，前置 4 拍铺垫切入最稳` : '已定位全曲能量最饱满的高潮区间',
    },
    source: 'builtin-ffmpeg',
  };
}

function checkPortListening(port, host = '127.0.0.1', timeoutMs = 350) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(val);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

async function probeStudioProject(port) {
  try {
    const res = await fetchWithTimeout(`http://127.0.0.1:${port}/api/project`, {}, 600);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function findFreePort(startPort, maxOffset = 20) {
  for (let p = startPort; p <= startPort + maxOffset; p++) {
    const busy = await checkPortListening(p);
    if (!busy) return p;
  }
  return startPort;
}

// Tool A: Search pre-indexed 18 open-source local UI repos
server.registerTool(
  'search_ui_components',
  {
    title: '检索本地开源 UI 组件索引（18 个仓库）',
    description:
      '毫秒级检索本地 18 个开源 UI 仓库（shadcn-ui, tweakcn, tremor, magicui, animate-ui, cult-ui, kokonut-ui, react-bits, neobrutalism-ui 等 1,600+ 精选组件），支持中英文关键词、仓库、Tier 与分类筛选。返回的 uic-* ID 可直接传给 get_motion_details 读取精确单文件源码。',
    inputSchema: {
      query: z.string().optional().describe('中英文关键词，支持空格多词（如 "apple iphone" / "图表 kpi" / "极光 卡片"）'),
      repo: z.string().optional().describe('按仓库筛选（如 shadcn-ui / magicui / tremor / cult-ui / animate-ui / neobrutalism-ui / react-bits 等）'),
      tier: z.union([z.number().int().min(1).max(3), z.string()]).optional().describe('按层级筛选：1（核心积木）/ 2（动效展示）/ 3（CSS与灵感）'),
      category: z.string().optional().describe('按分类筛选：data / card / mockup / text / background / control / fx / layout'),
      limit: z.number().int().min(1).max(100).default(24).describe('返回条数上限（默认 24）'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ query = '', repo, tier, category, limit = 24 } = {}) => {
    const { data, summary } = getUiComponentsIndex();
    const all = data.components || [];
    const repoFilter = repo && repo !== '全部' && repo !== 'all' ? String(repo).trim().toLowerCase() : '';
    const catFilter = category && category !== '全部' && category !== 'all' ? String(category).trim().toLowerCase() : '';
    const tierNum = tier !== undefined && tier !== '' && tier !== 'all' && tier !== '全部' ? Number(tier) : null;
    const tokens = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);

    const scored = [];
    for (const c of all) {
      if (repoFilter && c.repo.toLowerCase() !== repoFilter) continue;
      if (catFilter && c.category.toLowerCase() !== catFilter) continue;
      if (tierNum && c.tier !== tierNum) continue;

      if (!tokens.length) {
        scored.push({ c, sc: (4 - c.tier) * 10 });
        continue;
      }

      const nameHay = `${c.id} ${c.name}`.toLowerCase();
      const metaHay = `${c.repo} ${c.category} ${(c.tags || []).join(' ')}`.toLowerCase();
      const pathHay = String(c.relPath || '').toLowerCase();
      let sc = 0;
      let matchedAll = true;
      for (const tok of tokens) {
        const alts = UI_SEARCH_SYNONYMS[tok] || [];
        if (nameHay.includes(tok)) sc += 100;
        else if (metaHay.includes(tok)) sc += 55;
        else if (pathHay.includes(tok)) sc += 35;
        else if (alts.some((a) => nameHay.includes(a))) sc += 60;
        else if (alts.some((a) => metaHay.includes(a) || pathHay.includes(a))) sc += 25;
        else {
          matchedAll = false;
          break;
        }
      }
      if (matchedAll && sc > 0) {
        sc += (4 - c.tier) * 6;
        scored.push({ c, sc });
      }
    }

    scored.sort((a, b) => b.sc - a.sc || a.c.tier - b.c.tier || a.c.name.localeCompare(b.c.name));
    const capped = Math.min(100, Math.max(1, Number(limit) || 24));
    const top = scored.slice(0, capped).map(({ c }) => ({
      ...c,
      absolutePath: resolveInsideLibrary(c.relPath),
    }));

    const lines = top.map(
      (c, idx) =>
        `${idx + 1}. **${c.name}** (\`${c.id}\`) | \`${c.repo}\` T${c.tier} | \`${c.category}\` | \`${c.relPath}\``
    );

    return {
      content: [
        {
          type: 'text',
          text:
            lines.length > 0
              ? `检索本地开源 UI 组件库（共索引 ${summary.totalComponents} 项 / ${summary.totalRepos} 仓库），命中 ${scored.length} 项（展示前 ${top.length} 项）：\n\n${lines.join('\n')}`
              : `未在本地开源 UI 组件索引中找到匹配项（query="${query}" repo="${repoFilter}" category="${catFilter}"）。`,
        },
      ],
      structuredContent: {
        totalMatched: scored.length,
        totalIndexed: summary.totalComponents,
        repoStats: summary.repoStats,
        items: top,
      },
    };
  }
);

// Tool B: Save storyboard.json + scaffold project dirs under <WORKSPACE_DIR>/videos/<projectSlug>/
server.registerTool(
  'save_storyboard_project',
  {
    title: '保存视频工程分镜（storyboard.json）',
    description:
      '将整片工作台或 AI 生成的 storyboard.json 原子落盘至工作区 videos/<projectSlug>/storyboard.json，并自动创建 audio/ 与 scenes/ 目录供 Studio 实时预览与 60fps 导出。',
    inputSchema: {
      projectSlug: z.string().min(1).describe('项目目录名（如 "ai_efficiency_v1" 或 "苹果极简心流重启"）'),
      storyboard: z.record(z.string(), z.any()).describe('完整 StoryboardDocument 对象（含 title, styleKitId, pacingId, canvas, audio, scenes 等）'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ projectSlug, storyboard }) => {
    const safeSlug = sanitizeProjectSlug(projectSlug);
    if (!safeSlug) {
      throw new Error('无效的 projectSlug，请使用中英文、数字、下划线或连字符');
    }
    const projectDir = path.join(VIDEOS_DIR, safeSlug);
    const rootWithSep = VIDEOS_DIR.endsWith(path.sep) ? VIDEOS_DIR : VIDEOS_DIR + path.sep;
    if (!projectDir.startsWith(rootWithSep)) {
      throw new Error('项目路径越界');
    }

    ensureDir(projectDir);
    ensureDir(path.join(projectDir, 'audio'));
    ensureDir(path.join(projectDir, 'scenes'));

    const kitsData = readJsonCached(STYLE_KITS_PATH, { activeKitId: 'kit-douyin-burst', items: [] });
    const raw = storyboard && typeof storyboard === 'object' ? storyboard : {};
    const normalized = {
      version: raw.version || '4.0.0',
      slug: safeSlug,
      title: String(raw.title || safeSlug),
      description: raw.description || '',
      ...(raw.copy !== undefined ? { copy: raw.copy } : {}),
      styleKitId: raw.styleKitId || kitsData.activeKitId || 'kit-douyin-burst',
      ...(raw.pacingId ? { pacingId: raw.pacingId } : {}),
      canvas: {
        width: 1080,
        height: 1920,
        fps: 60,
        ...(raw.canvas || {}),
      },
      audio: {
        bpm: Number(raw.audio?.bpm || raw.bpm || 120),
        beatOffsetSec: Number(raw.audio?.beatOffsetSec || 0),
        ...(raw.audio || {}),
      },
      ...(raw.subtitles ? { subtitles: raw.subtitles } : {}),
      scenes: Array.isArray(raw.scenes) ? raw.scenes : [],
      meta: {
        ...(raw.meta || {}),
        savedAt: new Date().toISOString(),
      },
    };

    const storyboardPath = path.join(projectDir, 'storyboard.json');
    writeJsonAtomic(storyboardPath, normalized);
    const durationSec = computeStoryboardDurationSec(normalized);
    const videoProjects = scanVideoProjects();

    return {
      content: [
        {
          type: 'text',
          text: `已保存视频分镜工程「${normalized.title}」至 \`${storyboardPath}\`（共 ${normalized.scenes.length} 镜，预计总时长 ${durationSec}s，风格锁 \`${normalized.styleKitId}\`，${normalized.audio.bpm} BPM）。已自动就绪 \`audio/\` 与 \`scenes/\` 目录。`,
        },
      ],
      structuredContent: {
        ok: true,
        projectSlug: safeSlug,
        projectDir,
        storyboardPath,
        sceneCount: normalized.scenes.length,
        durationSec,
        storyboard: normalized,
        videoProjects,
      },
    };
  }
);

// Tool C: Spawn detached studio-core universal Video Studio for a project
server.registerTool(
  'launch_video_studio',
  {
    title: '一键启动 Studio 实时预览工作台',
    description:
      '为指定视频项目以后台独立进程启动 studio-core/cli/vstudio.mjs 实时预览 Studio（支持播放/拖动/BGM+SFX 实时混音/画布 AI Pin/60fps 导出），返回可点击的 http://127.0.0.1:<port> 地址。',
    inputSchema: {
      projectSlug: z.string().min(1).describe('视频项目目录名（videos/<projectSlug>）或项目目录路径'),
      port: z.number().int().min(1024).max(65535).optional().describe('可选端口（默认 4173，占用时自动顺延）'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ projectSlug, port = 4173 }) => {
    let projectDir = null;
    let safeSlug = '';

    if (path.isAbsolute(projectSlug)) {
      const resolved = path.resolve(projectSlug);
      const rootWithSep = VIDEOS_DIR.endsWith(path.sep) ? VIDEOS_DIR : VIDEOS_DIR + path.sep;
      if (resolved.startsWith(rootWithSep) && fs.existsSync(resolved)) {
        projectDir = resolved;
        safeSlug = path.basename(resolved);
      }
    }
    if (!projectDir) {
      safeSlug = sanitizeProjectSlug(projectSlug);
      projectDir = path.join(VIDEOS_DIR, safeSlug);
    }

    const sbPath = path.join(projectDir, 'storyboard.json');
    if (!fs.existsSync(projectDir) || !fs.existsSync(sbPath)) {
      return {
        content: [
          {
            type: 'text',
            text: `未找到项目分镜文件 \`${sbPath}\`。请先调用 \`save_storyboard_project\` 生成 storyboard.json。`,
          },
        ],
        structuredContent: {
          ok: false,
          error: `Missing storyboard.json at ${sbPath}`,
          projectSlug: safeSlug,
          projectDir,
        },
      };
    }

    if (!fs.existsSync(VSTUDIO_CLI_PATH)) {
      return {
        content: [
          {
            type: 'text',
            text: `Studio 引擎 CLI 尚未就绪（缺少 \`${VSTUDIO_CLI_PATH}\`）。`,
          },
        ],
        structuredContent: {
          ok: false,
          error: `Missing vstudio CLI at ${VSTUDIO_CLI_PATH}`,
          projectSlug: safeSlug,
          projectDir,
        },
      };
    }

    const desiredPort = Number(port) || 4173;
    let actualPort = desiredPort;
    let alreadyRunning = false;

    if (await checkPortListening(desiredPort)) {
      const info = await probeStudioProject(desiredPort);
      const sameProj =
        info &&
        (info.projectDir === projectDir ||
          info.slug === safeSlug ||
          info.projectSlug === safeSlug ||
          path.basename(String(info.projectDir || '')) === safeSlug);
      if (sameProj) {
        alreadyRunning = true;
      } else {
        actualPort = await findFreePort(desiredPort + 1, 24);
      }
    }

    const url = `http://127.0.0.1:${actualPort}`;
    if (alreadyRunning) {
      return {
        content: [{ type: 'text', text: `Studio 预览工作台已在运行：${url}（项目：${safeSlug}）` }],
        structuredContent: {
          ok: true,
          url,
          port: actualPort,
          pid: null,
          projectSlug: safeSlug,
          projectDir,
          ready: true,
          alreadyRunning: true,
        },
      };
    }

    const studioMetaDir = path.join(projectDir, '.studio');
    ensureDir(studioMetaDir);
    const logPath = path.join(studioMetaDir, 'studio.log');
    const logFd = fs.openSync(logPath, 'a');

    const child = spawn(
      process.execPath,
      [VSTUDIO_CLI_PATH, 'open', projectDir, '--port', String(actualPort)],
      {
        cwd: STUDIO_CORE_DIR,
        detached: true,
        stdio: ['ignore', logFd, logFd],
      }
    );
    child.unref();
    try {
      fs.closeSync(logFd);
    } catch {}

    // Poll briefly so Studio is ready when URL is clicked
    let ready = false;
    const deadline = Date.now() + 3600;
    while (Date.now() < deadline) {
      if (await checkPortListening(actualPort, '127.0.0.1', 250)) {
        ready = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 200));
    }

    return {
      content: [
        {
          type: 'text',
          text: `已启动 Studio 实时预览：${url}（项目：\`${safeSlug}\`，PID: ${child.pid || '-'}，状态：${ready ? '已就绪' : '正在热启动中，请稍候 1~2 秒刷新'}）。`,
        },
      ],
      structuredContent: {
        ok: true,
        url,
        port: actualPort,
        pid: child.pid || null,
        projectSlug: safeSlug,
        projectDir,
        ready,
        alreadyRunning: false,
        logPath,
      },
    };
  }
);

// Tool D: Analyze BGM rhythm (BPM / energy envelope / drops / breakdown valleys)
server.registerTool(
  'analyze_bgm_rhythm',
  {
    title: '分析 BGM 节拍与能量曲线（BPM / Drop / 留白）',
    description:
      '调用 studio-core/engine/bgm-analyzer.mjs 或内置 ffmpeg-static PCM 能量分析器，输出精确 BPM、拍长、每 0.25s 能量包络、高潮 Drop 时间点、低能留白段与最佳切片推荐，用于第④步「节奏定 BGM 吸拍」。',
    inputSchema: {
      audioPath: z.string().min(1).describe('本地音频文件路径（绝对路径或相对工作区/素材库路径，支持 mp3/wav/m4a）'),
      hintBpm: z.number().min(40).max(240).optional().describe('可选：来自第③步剪辑节奏的目标参考 BPM（如 120 或 128）'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ audioPath, hintBpm }) => {
    const absAudio = resolveAudioPathSafe(audioPath);
    if (!absAudio) {
      return {
        content: [{ type: 'text', text: `未找到音频文件：\`${audioPath}\`` }],
        structuredContent: { ok: false, error: `Audio file not found: ${audioPath}` },
      };
    }

    let result = null;
    if (fs.existsSync(BGM_ANALYZER_PATH)) {
      try {
        const mod = await import(`${pathToFileURL(BGM_ANALYZER_PATH).href}?t=${Math.floor(fs.statSync(BGM_ANALYZER_PATH).mtimeMs)}`);
        const fn = mod.analyzeBgmRhythm || mod.analyzeBgm || mod.analyzeAudio || mod.default;
        if (typeof fn === 'function') {
          const out = await fn(absAudio, { hintBpm, bpm: hintBpm });
          if (out && typeof out === 'object') {
            result = { ok: true, audioPath: absAudio, ...out, source: 'studio-core' };
          }
        }
      } catch {
        result = null;
      }
    }

    if (!result) {
      result = await builtinAnalyzeBgmRhythm(absAudio, hintBpm);
    }

    // Normalize studio-core & builtin outputs into a unified contract
    const rawDrops = Array.isArray(result.drops) ? result.drops : [];
    const normalizedDrops = rawDrops.map((d) =>
      typeof d === 'number' ? { t: d, energy: 0.8, jump: 0.25 } : { t: Number(d.t), energy: Number(d.energy ?? 0.8), jump: Number(d.jump ?? 0.2) }
    );
    result.drops = normalizedDrops;
    result.dropTimestamps = normalizedDrops.map((d) => d.t);
    result.energyWindowSec = Number(result.energyWindowSec || result.windowSec || 0.25);

    if (!Array.isArray(result.segments) && Array.isArray(result.energyCurve) && result.energyCurve.length > 0) {
      const ec = result.energyCurve;
      const wSec = result.energyWindowSec;
      const dur = Number(result.durationSec || ec.length * wSec);
      const segWindows = Math.max(12, Math.min(40, Math.round(ec.length / 8)));
      const segs = [];
      const labelMap = { intro: '前奏铺垫', buildup: '节奏推进', drop: '高能副歌 / Drop', breakdown: '低能留白 / 反转', outro: '尾声收口' };
      for (let s = 0; s < ec.length; s += segWindows) {
        const e = Math.min(ec.length, s + segWindows);
        let sum = 0;
        for (let i = s; i < e; i++) sum += ec[i];
        const avg = sum / Math.max(1, e - s);
        const startSec = Number((s * wSec).toFixed(2));
        const endSec = Number(Math.min(dur, e * wSec).toFixed(2));
        const hasDrop = normalizedDrops.some((d) => d.t >= startSec && d.t < endSec);
        const type =
          s === 0 && avg < 0.55 ? 'intro' : hasDrop || avg >= 0.72 ? 'drop' : avg < 0.35 ? 'breakdown' : e >= ec.length ? 'outro' : 'buildup';
        segs.push({ startSec, endSec, avgEnergy: Number(avg.toFixed(3)), type, label: labelMap[type] });
      }
      result.segments = segs;
    }

    if (!result.recommendedSlice && result.recommendedSlices?.sec20) {
      result.recommendedSlice = {
        ...result.recommendedSlices.sec20,
        reason: normalizedDrops.length > 0 ? `已围绕高能段及 Drop（${normalizedDrops[0].t}s 等）定位最佳 20s 切片` : '已定位全曲能量最饱满的 20s 切片',
      };
    }

    const dropStr =
      normalizedDrops.length > 0
        ? normalizedDrops.map((d) => `${d.t}s（能量 ${Math.round(d.energy * 100)}%）`).join(', ')
        : '（平滑推进，无骤降爆发点）';
    const segStr = (result.segments || [])
      .slice(0, 8)
      .map((s) => `- ${s.startSec}s–${s.endSec}s：**${s.label || s.type}**（能量 ${Math.round((s.avgEnergy ?? s.energy ?? 0.5) * 100)}%）`)
      .join('\n');

    return {
      content: [
        {
          type: 'text',
          text: [
            `## BGM 节拍与能量分析（\`${path.basename(absAudio)}\`）`,
            `- 总时长：${result.durationSec ?? '-'}s | 识别 BPM：**${result.bpm}**（每拍 ${result.secPerBeat ?? (60 / (result.bpm || 120)).toFixed(4)}s）| 起始拍偏移：${result.beatOffsetSec ?? 0}s`,
            `- 高能 Drop 时间点：${dropStr}`,
            result.recommendedSlice
              ? `- 推荐切片：\`${result.recommendedSlice.startSec}s → ${result.recommendedSlice.endSec}s\`（${result.recommendedSlice.reason || ''}）`
              : '',
            segStr ? `\n### 能量分段\n${segStr}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
      structuredContent: result,
    };
  }
);

// Tool E: Batch-read local original style preview JPEGs as data URIs (for Antigravity inline sidebar iframe)
server.registerTool(
  'app_get_style_previews',
  {
    title: '批量读取视觉皮肤高清原图预览（data URI）',
    description:
      '按 ID 列表（单次最多 36 个）批量读取 素材库/style-previews/<id>.jpg 真实高清原图并返回 data:image/jpeg;base64,... 映射，供无 localhost 静态路由的 IDE 内嵌面板流畅展示原画/游戏实机/官网实拍图。',
    inputSchema: {
      ids: z.array(z.string()).min(1).max(36).describe('需要加载原图预览的视觉皮肤 ID 列表（最多 36 个）'),
    },
    _meta: DUAL_VISIBILITY_META,
  },
  async ({ ids }) => {
    const state = getLibraryState();
    const uiMap = new Map((state.uiStyles || []).map((u) => [u.id, u]));
    const previews = {};
    const sliced = (ids || []).slice(0, 36);

    for (const id of sliced) {
      const style = uiMap.get(id);
      let absPath = style?.previewImagePath || null;
      if (!absPath) {
        const safeBase = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
        if (safeBase) {
          const fallbackPath = path.join(STYLE_PREVIEWS_DIR, `${safeBase}.jpg`);
          if (fs.existsSync(fallbackPath)) absPath = fallbackPath;
        }
      }
      if (!absPath || !fs.existsSync(absPath)) continue;
      try {
        const ext = path.extname(absPath).toLowerCase();
        const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
        const b64 = fs.readFileSync(absPath).toString('base64');
        previews[id] = `data:${mime};base64,${b64}`;
      } catch {}
    }

    return {
      content: [{ type: 'text', text: `已返回 ${Object.keys(previews).length}/${sliced.length} 张高清参考原图预览。` }],
      structuredContent: { previews, count: Object.keys(previews).length },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
