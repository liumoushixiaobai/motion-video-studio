#!/usr/bin/env node
/**
 * Antigravity Sidecar: 动效库常驻独立桌面窗口（Motion Studio Companion）
 * - 自动伴随 Antigravity 启动常驻运行
 * - 直接复用插件最新版 dist/app.html 与 src/server.mjs（零重复，后续升级自动同步）
 * - 通过 SEP-1865 MCP App postMessage 宿主桥接，读写同一份共享动效库目录
 * - 监听本地 JSON 变更，通过 SSE 实时同步右侧面板与独立窗口
 * - 启动时若尚无已连接窗口，自动以 Chrome --app 独立桌面窗口模式弹出
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { StringDecoder } from 'node:string_decoder';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');
const MCP_SERVER_PATH = path.join(PLUGIN_ROOT, 'src', 'server.mjs');
const APP_HTML_PATH = path.join(PLUGIN_ROOT, 'dist', 'app.html');
const NODE_BIN = process.execPath || 'node';
const CHROME_BIN =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((c) => fs.existsSync(c)) ||
  'google-chrome';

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
  let port = Number(process.env.MOTION_WINDOW_PORT || 43921);
  let noAutoOpen = process.env.MOTION_WINDOW_NO_OPEN === '1';
  for (const arg of argv) {
    if (arg.startsWith('--library-dir=')) libraryDir = arg.slice('--library-dir='.length);
    else if (arg.startsWith('--port=')) port = Number(arg.slice('--port='.length)) || 43921;
    else if (arg === '--no-open') noAutoOpen = true;
  }
  return { libraryDir, port, noAutoOpen };
}

const { libraryDir, port, noAutoOpen } = parseArgs(process.argv.slice(2));
const DATA_DIR =
  process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR ||
  path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'motion-library', 'sidecar');
const CHROME_PROFILE_DIR = path.join(DATA_DIR, 'chrome-app-profile');
const LAUNCH_LOCK_FILE = path.join(DATA_DIR, 'last-launch.txt');

fs.mkdirSync(DATA_DIR, { recursive: true });

// ===================== Managed MCP Child Process =====================
class McpStdioBridge {
  constructor() {
    this.proc = null;
    this.buf = '';
    this.decoder = new StringDecoder('utf8');
    this.nextId = 1;
    this.pending = new Map();
    this.readyPromise = null;
    this.shuttingDown = false;
  }

  ensureStarted() {
    if (this.proc && !this.proc.killed && this.readyPromise) {
      return this.readyPromise;
    }
    this.readyPromise = this._spawnAndInit();
    return this.readyPromise;
  }

  async _spawnAndInit() {
    this.buf = '';
    this.decoder = new StringDecoder('utf8');
    const proc = spawn(NODE_BIN, [MCP_SERVER_PATH, `--library-dir=${libraryDir}`], {
      cwd: PLUGIN_ROOT,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    this.proc = proc;

    proc.stdout.on('data', (chunk) => {
      this.buf += this.decoder.write(chunk);
      const lines = this.buf.split('\n');
      this.buf = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined && this.pending.has(msg.id)) {
            const { resolve, reject, timer } = this.pending.get(msg.id);
            clearTimeout(timer);
            this.pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
            else resolve(msg.result);
          }
        } catch (err) {
          console.error('[motion-window] parse error:', err.message);
        }
      }
    });

    proc.stderr.on('data', (d) => {
      const text = d.toString('utf8').trim();
      if (text) console.error('[motion-server]', text);
    });

    proc.on('exit', (code) => {
      for (const [, { reject, timer }] of this.pending) {
        clearTimeout(timer);
        reject(new Error(`MCP server exited (${code})`));
      }
      this.pending.clear();
      if (this.proc === proc) {
        this.proc = null;
        this.readyPromise = null;
      }
      if (!this.shuttingDown) {
        console.error(`[motion-window] child MCP server exited (${code}), will respawn on next call`);
      }
    });

    await this._sendRaw('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'motion-window-sidecar', version: '1.0.0' },
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }

  _sendRaw(method, params, timeoutMs = 25000) {
    return new Promise((resolve, reject) => {
      if (!this.proc || this.proc.killed) {
        return reject(new Error('MCP server not running'));
      }
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP request timeout: ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  async callTool(name, args = {}) {
    await this.ensureStarted();
    return this._sendRaw('tools/call', { name, arguments: args });
  }

  stop() {
    this.shuttingDown = true;
    if (this.proc && !this.proc.killed) {
      this.proc.kill('SIGTERM');
    }
  }
}

const mcp = new McpStdioBridge();

// ===================== SSE Clients & File Sync =====================
const sseClients = new Set();
let lastSelfWriteAt = 0;

function broadcastEvent(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

let watchTimer = null;
function startLibraryWatcher() {
  if (!fs.existsSync(libraryDir)) return;
  try {
    fs.watch(libraryDir, { persistent: false }, (_evt, filename) => {
      if (!filename || !filename.endsWith('.json')) return;
      if (Date.now() - lastSelfWriteAt < 1500) return;
      clearTimeout(watchTimer);
      watchTimer = setTimeout(() => {
        broadcastEvent('library-updated', { file: filename, at: Date.now() });
      }, 300);
    });
  } catch (err) {
    console.error('[motion-window] fs.watch skipped:', err.message);
  }
  let uiWatchTimer = null;
  try {
    const distDir = path.dirname(APP_HTML_PATH);
    fs.watch(distDir, { persistent: false }, (_evt, filename) => {
      if (filename && filename !== 'app.html') return;
      clearTimeout(uiWatchTimer);
      uiWatchTimer = setTimeout(() => {
        broadcastEvent('ui-rebuilt', { at: Date.now() });
      }, 250);
    });
  } catch {}
}
const SIDECAR_BOOT_ID = String(Date.now());

// ===================== Desktop Window Launcher =====================
function launchStandaloneWindow(url, force = false) {
  if (!force) {
    // Cooldown guard so rapid sidecar restarts don't spawn duplicate windows
    try {
      if (fs.existsSync(LAUNCH_LOCK_FILE)) {
        const lastTs = Number(fs.readFileSync(LAUNCH_LOCK_FILE, 'utf8').trim()) || 0;
        if (Date.now() - lastTs < 15000) return false;
      }
      fs.writeFileSync(LAUNCH_LOCK_FILE, String(Date.now()), 'utf8');
    } catch {}
  }

  if (process.platform === 'darwin' && fs.existsSync(CHROME_BIN)) {
    fs.mkdirSync(CHROME_PROFILE_DIR, { recursive: true });
    const child = spawn(
      CHROME_BIN,
      [
        `--app=${url}`,
        `--user-data-dir=${CHROME_PROFILE_DIR}`,
        '--window-size=560,940',
        '--window-position=880,40',
        '--no-first-run',
        '--no-default-browser-check',
      ],
      { detached: true, stdio: 'ignore' }
    );
    child.unref();
    return true;
  }

  if (process.platform === 'darwin') {
    execFile('open', [url], () => {});
    return true;
  }
  return false;
}

// ===================== Host Shell HTML =====================
function buildHostShellHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>素材库 · 整片工作台</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;
      background: #F5F5F7;
      color: #1D1D1F;
      -webkit-font-smoothing: antialiased;
    }
    .shell { display: flex; flex-direction: column; width: 100vw; height: 100vh; background: #F5F5F7; }
    .companion-bar {
      height: 34px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: blur(20px) saturate(180%);
      -webkit-backdrop-filter: blur(20px) saturate(180%);
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
      font-size: 11.5px;
      font-weight: 500;
      color: #6E6E73;
      user-select: none;
      flex-shrink: 0;
    }
    .cbar-left { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .live-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #34C759;
      box-shadow: 0 0 0 3px rgba(52, 199, 89, 0.18);
      flex-shrink: 0;
    }
    .live-dot.offline { background: #FF9F0A; box-shadow: 0 0 0 3px rgba(255, 159, 10, 0.18); }
    .cbar-actions { display: flex; align-items: center; gap: 6px; }
    .cbar-btn {
      border: 1px solid rgba(0, 0, 0, 0.09);
      background: #FFFFFF;
      color: #1D1D1F;
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      transition: all 0.15s ease;
    }
    .cbar-btn:hover { border-color: rgba(0, 113, 227, 0.45); color: #0071E3; background: #F5F9FF; }
    .cbar-btn:active { transform: scale(0.97); }
    iframe#app-frame {
      flex: 1;
      width: 100%;
      height: 100%;
      border: none;
      display: block;
      background: #F5F5F7;
    }
  </style>
</head>
<body>
  <div class="shell">
    <div class="companion-bar">
      <div class="cbar-left">
        <span class="live-dot" id="live-dot"></span>
        <span id="live-status">素材库常驻窗口 · 与 Antigravity 实时同步</span>
      </div>
      <div class="cbar-actions">
        <button class="cbar-btn" id="btn-sync-now" title="同步最新数据">↻ 同步</button>
        <button class="cbar-btn" id="btn-open-dir" title="在 Finder 打开素材库文件夹">📂 目录</button>
        <button class="cbar-btn" id="btn-reload-ui" title="重新加载最新版界面">⟳ 重载</button>
      </div>
    </div>
    <iframe id="app-frame" src="/app.html" allow="clipboard-read; clipboard-write; fullscreen; autoplay"></iframe>
  </div>
  <script>
    const frame = document.getElementById('app-frame');
    const liveDot = document.getElementById('live-dot');
    const liveStatus = document.getElementById('live-status');
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');

    function getTheme() {
      return 'light';
    }

    function getHostContext() {
      return {
        theme: 'light',
        platform: 'desktop',
        displayMode: 'inline',
        locale: navigator.language || 'zh-CN',
        styles: {
          variables: {
            '--color-background-primary': '#F5F5F7',
            '--color-background-secondary': '#FFFFFF',
            '--color-background-tertiary': '#EAEAEF',
            '--color-text-primary': '#1D1D1F',
            '--color-text-secondary': '#6E6E73',
            '--color-text-tertiary': '#86868B',
            '--color-border-primary': 'rgba(0, 0, 0, 0.08)',
            '--color-border-secondary': 'rgba(0, 0, 0, 0.05)',
          },
        },
      };
    }

    function postToFrame(msg) {
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage(msg, '*');
      }
    }

    async function callMcpApi(name, args) {
      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, arguments: args || {} }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || ('HTTP ' + res.status));
      }
      return data.result;
    }

    async function pushFreshToolResult(preserveTab = false) {
      try {
        const result = await callMcpApi(preserveTab ? 'app_get_state' : 'open_motion_library', {});
        postToFrame({
          jsonrpc: '2.0',
          method: 'ui/notifications/tool-result',
          params: result,
        });
      } catch (err) {
        console.error('Failed to push state:', err);
      }
    }

    // SEP-1865 MCP App Host postMessage Bridge
    window.addEventListener('message', async (event) => {
      if (!frame || event.source !== frame.contentWindow) return;
      const msg = event.data;
      if (!msg || msg.jsonrpc !== '2.0') return;

      const { id, method, params } = msg;

      if (method === 'ui/initialize') {
        postToFrame({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2026-01-26',
            hostInfo: { name: 'MotionStudioDesktop', version: '1.0.0' },
            hostCapabilities: {
              openLinks: {},
              serverTools: {},
            },
            hostContext: getHostContext(),
          },
        });
        return;
      }

      if (method === 'ui/notifications/initialized') {
        pushFreshToolResult(false);
        return;
      }

      if (method === 'tools/call') {
        try {
          const result = await callMcpApi(params?.name, params?.arguments || {});
          postToFrame({ jsonrpc: '2.0', id, result });
        } catch (err) {
          postToFrame({
            jsonrpc: '2.0',
            id,
            error: { code: -32000, message: String(err.message || err) },
          });
        }
        return;
      }

      if (method === 'ui/open-link') {
        const url = params?.url;
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
        postToFrame({ jsonrpc: '2.0', id, result: {} });
        return;
      }

      if (method === 'com.google.antigravity/toggle-aux-pane') {
        try {
          const r = await fetch('/api/open-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uri: params?.uri || '' }),
          });
          postToFrame({ jsonrpc: '2.0', id, result: { isError: !r.ok } });
        } catch {
          postToFrame({ jsonrpc: '2.0', id, result: { isError: true } });
        }
        return;
      }

      if (method === 'ping') {
        postToFrame({ jsonrpc: '2.0', id, result: {} });
        return;
      }

      if (id !== undefined) {
        postToFrame({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: 'Method not supported in desktop window: ' + method },
        });
      }
    });

    darkMq.addEventListener('change', () => {
      postToFrame({
        jsonrpc: '2.0',
        method: 'ui/notifications/host-context-changed',
        params: getHostContext(),
      });
    });

    // SSE Live Sync with Antigravity & disk changes
    let knownBootId = null;
    function connectSse() {
      const es = new EventSource('/api/events');
      es.onopen = () => {
        liveDot.classList.remove('offline');
        liveStatus.textContent = '素材库常驻窗口 · 与 Antigravity 实时同步';
      };
      es.addEventListener('connected', (ev) => {
        try {
          const info = JSON.parse(ev.data || '{}');
          if (info.bootId) {
            if (knownBootId && knownBootId !== info.bootId) {
              window.location.reload();
              return;
            }
            knownBootId = info.bootId;
          }
        } catch {}
      });
      es.addEventListener('ui-rebuilt', () => {
        liveStatus.textContent = '检测到新版界面，正在自动刷新...';
        frame.src = '/app.html?v=' + Date.now();
      });
      es.addEventListener('library-updated', () => {
        liveStatus.textContent = '检测到 Antigravity 更新了素材库';
        pushFreshToolResult(true);
        const syncBtn = document.getElementById('btn-sync-now');
        if (syncBtn) {
          syncBtn.style.background = '#0071E3';
          syncBtn.style.borderColor = '#0071E3';
          syncBtn.style.color = '#ffffff';
          syncBtn.textContent = '↻ 有更新 · 同步';
        }
      });
      es.onerror = () => {
        liveDot.classList.add('offline');
        liveStatus.textContent = '等待 Antigravity 重连...';
      };
    }
    connectSse();

    document.getElementById('btn-sync-now').onclick = () => {
      const syncBtn = document.getElementById('btn-sync-now');
      if (syncBtn) {
        syncBtn.removeAttribute('style');
        syncBtn.textContent = '↻ 同步';
      }
      liveStatus.textContent = '素材库常驻窗口 · 与 Antigravity 实时同步';
      pushFreshToolResult(true);
    };
    document.getElementById('btn-reload-ui').onclick = () => { frame.src = '/app.html?v=' + Date.now(); };
    document.getElementById('btn-open-dir').onclick = () => {
      fetch('/api/open-dir', { method: 'POST' });
    };
  </script>
</body>
</html>
`;
}

// ===================== HTTP Server =====================
function readBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > maxBytes) {
        req.destroy();
        reject(new Error('Body too large'));
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function resolveSafeLibraryFile(uriOrPath) {
  let raw = String(uriOrPath || '').trim();
  if (raw.startsWith('file://')) {
    try {
      raw = decodeURIComponent(new URL(raw).pathname);
    } catch {
      raw = decodeURI(raw.slice('file://'.length));
    }
  }
  const abs = path.resolve(raw);
  const rootWithSep = libraryDir.endsWith(path.sep) ? libraryDir : libraryDir + path.sep;
  const videosDir = path.join(path.resolve(libraryDir, '..'), 'videos');
  const videosWithSep = videosDir.endsWith(path.sep) ? videosDir : videosDir + path.sep;
  if (abs !== libraryDir && !abs.startsWith(rootWithSep) && abs !== videosDir && !abs.startsWith(videosWithSep)) return null;
  return fs.existsSync(abs) ? abs : null;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);

  if (req.method === 'GET' && reqUrl.pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && reqUrl.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, port, libraryDir, clients: sseClients.size }));
    return;
  }

  if (req.method === 'GET' && reqUrl.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(buildHostShellHtml());
    return;
  }

  if (req.method === 'GET' && reqUrl.pathname === '/app.html') {
    try {
      const html = fs.readFileSync(APP_HTML_PATH, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Failed to read dist/app.html: ' + err.message);
    }
    return;
  }

  if (req.method === 'GET' && reqUrl.pathname.startsWith('/style-previews/')) {
    try {
      const rawName = decodeURIComponent(reqUrl.pathname.slice('/style-previews/'.length));
      const base = path.basename(rawName);
      if (!base || base !== rawName || !/^[a-zA-Z0-9._-]+$/.test(base)) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Invalid filename');
        return;
      }
      const previewsRoot = path.resolve(libraryDir, 'style-previews');
      const absPath = path.resolve(previewsRoot, base);
      if (!absPath.startsWith(previewsRoot + path.sep) || !fs.existsSync(absPath)) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Preview image not found');
        return;
      }
      const ext = path.extname(base).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      const buf = fs.readFileSync(absPath);
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': buf.length,
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(buf);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Failed to serve preview: ' + err.message);
    }
    return;
  }

  if (req.method === 'GET' && reqUrl.pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });
    res.write(`retry: 800\nevent: connected\ndata: ${JSON.stringify({ ok: true, bootId: SIDECAR_BOOT_ID })}\n\n`);
    sseClients.add(res);
    const keepalive = setInterval(() => {
      try { res.write(': ping\n\n'); } catch { clearInterval(keepalive); sseClients.delete(res); }
    }, 25000);
    req.on('close', () => {
      clearInterval(keepalive);
      sseClients.delete(res);
    });
    return;
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/mcp') {
    try {
      const body = JSON.parse((await readBody(req)) || '{}');
      const name = String(body.name || '');
      const args = body.arguments && typeof body.arguments === 'object' ? body.arguments : {};
      if (!name) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing tool name' }));
        return;
      }
      if (/^(app_(toggle|save|delete|download)|add_|download_|save_storyboard)/.test(name)) {
        lastSelfWriteAt = Date.now();
      }
      const result = await mcp.callTool(name, args);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ result }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/open-file') {
    try {
      const body = JSON.parse((await readBody(req)) || '{}');
      const safePath = resolveSafeLibraryFile(body.uri || body.path || '');
      if (!safePath) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'File outside library or not found' }));
        return;
      }
      execFile('open', [safePath], () => {});
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/open-dir') {
    execFile('open', [libraryDir], () => {});
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/open-window') {
    const launched = launchStandaloneWindow(`http://127.0.0.1:${port}`, true);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: launched }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`[motion-window] port ${port} already active, keeping alive`);
    // Another instance is already serving; trigger window open if none connected and exit cleanly after check
    fetch(`http://127.0.0.1:${port}/health`)
      .then((r) => r.json())
      .then((h) => {
        if (!noAutoOpen && h && h.clients === 0) {
          launchStandaloneWindow(`http://127.0.0.1:${port}`, false);
        }
      })
      .catch(() => {})
      .finally(() => process.exit(0));
    return;
  }
  console.error('[motion-window] server error:', err);
  process.exit(1);
});

server.listen(port, '127.0.0.1', async () => {
  const url = `http://127.0.0.1:${port}`;
  console.log(`[motion-window] listening at ${url} (library: ${libraryDir})`);
  startLibraryWatcher();
  mcp.ensureStarted().catch((e) => console.error('[motion-window] initial MCP start failed:', e.message));

  if (!noAutoOpen) {
    // Wait briefly so an already-open window can reconnect SSE first
    setTimeout(() => {
      if (sseClients.size === 0) {
        const ok = launchStandaloneWindow(url, false);
        console.log(`[motion-window] auto-launch standalone window: ${ok}`);
      }
    }, 1800);
  }
});

function shutdown() {
  mcp.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
