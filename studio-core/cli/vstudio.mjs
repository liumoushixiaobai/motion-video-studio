#!/usr/bin/env node
/**
 * Unified Video Studio CLI (`vstudio`)
 *
 * Commands:
 *   vstudio new <slug> [--kit kit-minimal-duo] [--pacing pace-3sec-hook-punch] [--title "..."]
 *   vstudio open <projectDir> [--port 4173] [--no-open]
 *   vstudio analyze-audio <audioPath> [--bpm 120] [--out analysis.json]
 *   vstudio preview <projectDir> --contact-sheet [--out contact-sheet.png]
 *   vstudio render <projectDir> [--fps 60] [--out output.mp4] [--workers 4]
 *   vstudio export-nle <projectDir> [--format mov|webm] [--fps 30]
 */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { createServer } from 'vite';
import { analyzeBgm } from '../engine/bgm-analyzer.mjs';
import {
  getDefaultStoryboard,
  loadLibraryData,
  STUDIO_ROOT,
  WORKSPACE_ROOT,
} from './server-api.mjs';
import { generateContactSheet } from './contact-sheet.mjs';
import { renderProject } from './render.mjs';
import { exportNle } from './export-nle.mjs';

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function resolveProjectArg(arg) {
  if (!arg) {
    throw new Error('Missing <projectDir> argument.');
  }
  const direct = path.resolve(arg);
  if (fs.existsSync(direct)) return direct;
  const inVideos = path.join(WORKSPACE_ROOT, 'videos', arg);
  if (fs.existsSync(inVideos)) return inVideos;
  return direct;
}

function printHelp() {
  console.log(`
Apple Silver-White Universal Video Studio CLI (vstudio)

Usage:
  node studio-core/cli/vstudio.mjs <command> [options]

Commands:
  new <slug> [--kit <id>] [--pacing <id>] [--title <name>] [--bpm <num>]
      Scaffold lightweight videos/<slug>/storyboard.json + audio/ + scenes/

  open <projectDir> [--port 4173] [--no-open]
      Start Vite Apple Silver-White Studio + REST API for <projectDir>

  analyze-audio <audioPath> [--bpm <hint>] [--window 0.25] [--out <json>]
      Analyze BGM RMS energy curve, drops, valleys, BPM & beat grid

  preview <projectDir> --contact-sheet [--out <png>]
      Capture Start/Mid/End keyframes per scene & composite .studio/contact-sheet.png

  render <projectDir> [--fps 60] [--out <mp4>] [--workers 4]
      Freeze snapshot, parallel headless Chrome CDP PNG capture + 48kHz audio mux

  export-nle <projectDir> [--format mov|webm] [--fps 30]
      Export per-scene transparent overlays + audio stems + nle-manifest.json
`);
}

async function cmdNew(slug, flags) {
  if (!slug) {
    throw new Error('Usage: vstudio new <slug> [--kit ...] [--pacing ...]');
  }
  const cleanSlug = slug.replace(/[\\/]+/g, '-').trim();
  const projectDir = path.join(WORKSPACE_ROOT, 'videos', cleanSlug);
  fs.mkdirSync(path.join(projectDir, 'audio'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'scenes'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, '.studio'), { recursive: true });

  const storyboardPath = path.join(projectDir, 'storyboard.json');
  if (fs.existsSync(storyboardPath) && !flags.force) {
    throw new Error(`Project already exists: ${storyboardPath} (pass --force to overwrite)`);
  }

  const lib = loadLibraryData();
  const kit =
    lib.styleKits.find((k) => k.id === flags.kit) ||
    lib.styleKits.find((k) => k.id === 'kit-minimal-duo') ||
    lib.styleKits[0];
  const pacingId = flags.pacing || kit?.defaultPacingId || 'pace-3sec-hook-punch';
  const pacing = lib.pacing.find((p) => p.id === pacingId);

  const doc = getDefaultStoryboard(cleanSlug);
  doc.title = typeof flags.title === 'string' ? flags.title : cleanSlug;
  doc.styleKitId = kit?.id || 'kit-minimal-duo';
  doc.pacingId = pacingId;
  doc.audio.bpm = Number(flags.bpm) || Number(pacing?.bpm) || 120;

  fs.writeFileSync(storyboardPath, JSON.stringify(doc, null, 2), 'utf8');

  console.log(`✓ Created lightweight video project: ${projectDir}`);
  console.log(`  - storyboard.json (kit=${doc.styleKitId}, pacing=${doc.pacingId}, bpm=${doc.audio.bpm})`);
  console.log(`  - audio/  (place BGM mp3/wav here)`);
  console.log(`  - scenes/ (optional custom L0+L1 .tsx hero scenes)`);
  console.log(`\nNext:\n  node studio-core/cli/vstudio.mjs open "${projectDir}"`);
}

async function cmdOpen(projectArg, flags) {
  const projectDir = resolveProjectArg(projectArg);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }
  process.env.VSTUDIO_PROJECT_DIR = projectDir;
  const port = Number(flags.port) || 4173;

  const server = await createServer({
    root: STUDIO_ROOT,
    configFile: path.join(STUDIO_ROOT, 'vite.config.ts'),
    server: {
      host: '127.0.0.1',
      port,
      strictPort: false,
    },
  });

  await server.listen();
  const addr = server.httpServer.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const url = `http://127.0.0.1:${actualPort}`;

  console.log(`\n Apple Silver-White Video Studio is running:`);
  console.log(`  Studio UI : ${url}`);
  console.log(`  Player    : ${url}/player.html`);
  console.log(`  Project   : ${projectDir}\n`);

  if (!flags['no-open'] && process.platform === 'darwin') {
    try {
      const child = spawn('open', [url], { detached: true, stdio: 'ignore' });
      child.unref();
    } catch {
      // ignore if headless
    }
  }
}

async function cmdAnalyzeAudio(audioArg, flags) {
  if (!audioArg) {
    throw new Error('Usage: vstudio analyze-audio <audioPath> [--bpm 120]');
  }
  const result = await analyzeBgm(path.resolve(audioArg), {
    hintBpm: flags.bpm ? Number(flags.bpm) : undefined,
    windowSec: flags.window ? Number(flags.window) : 0.25,
  });
  const json = JSON.stringify(result, null, 2);
  if (typeof flags.out === 'string') {
    fs.writeFileSync(path.resolve(flags.out), json, 'utf8');
    console.log(`✓ Saved audio analysis to ${path.resolve(flags.out)}`);
  } else {
    process.stdout.write(json + '\n');
  }
}

async function cmdPreview(projectArg, flags) {
  const projectDir = resolveProjectArg(projectArg);
  const res = await generateContactSheet(projectDir, {
    out: typeof flags.out === 'string' ? flags.out : undefined,
  });
  console.log(`✓ Contact sheet ready (${res.shotCount} shots): ${res.outputPath}`);
}

async function cmdRender(projectArg, flags) {
  const projectDir = resolveProjectArg(projectArg);
  await renderProject(projectDir, {
    fps: flags.fps ? Number(flags.fps) : undefined,
    out: typeof flags.out === 'string' ? flags.out : undefined,
    workers: flags.workers ? Number(flags.workers) : undefined,
  });
}

async function cmdExportNle(projectArg, flags) {
  const projectDir = resolveProjectArg(projectArg);
  await exportNle(projectDir, {
    format: typeof flags.format === 'string' ? flags.format : 'mov',
    fps: flags.fps ? Number(flags.fps) : undefined,
    outDir: typeof flags.outDir === 'string' ? flags.outDir : undefined,
  });
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const cmd = positionals[0];

  if (!cmd || cmd === 'help' || flags.help) {
    printHelp();
    process.exit(0);
  }

  switch (cmd) {
    case 'new':
      await cmdNew(positionals[1], flags);
      process.exit(0);
    case 'open':
      await cmdOpen(positionals[1], flags);
      break;
    case 'analyze-audio':
      await cmdAnalyzeAudio(positionals[1], flags);
      process.exit(0);
    case 'preview':
      await cmdPreview(positionals[1], flags);
      process.exit(0);
    case 'render':
      await cmdRender(positionals[1], flags);
      process.exit(0);
    case 'export-nle':
      await cmdExportNle(positionals[1], flags);
      process.exit(0);
    default:
      console.error(`Unknown command: ${cmd}`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[vstudio error] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
